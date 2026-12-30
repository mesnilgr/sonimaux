// conseils.js — la fiche d'un enfant entre, une phrase et une activité sortent. Aucun écran ici : la première règle vraie gagne.
import { estSon, DIRE, MOTS, PHRASES } from '../contenu.js';
import { sonsDe } from '../graphemes.js';
import { bons, ecart } from '../revision.js';
import { FICHES, GESTES, pourquoi } from './sons-parents.js';
/** Les sept activités qui servent toujours. */
export const GENERALES = [
  { id: 'bruits', titre: 'Trois bruits, les yeux fermés', texte: 'Écoutez ensemble trois bruits de la maison, les yeux fermés. Chacun dit ce qu’il a entendu, dans l’ordre.' },
  { id: 'miroir', titre: 'Le miroir', texte: 'Dites les deux sons devant un miroir et regardez les lèvres. L’un fait la bouche sans le son, l’autre devine.' },
  { id: 'tortue', titre: 'Parler en tortue', texte: 'Dites une syllabe très lentement, sans couper : « sssaaa ». L’enfant devine, puis c’est son tour.' },
  { id: 'cuisine', titre: 'La chasse dans la cuisine', texte: 'Cherchez la première lettre de son prénom sur les paquets de la cuisine. Trois trouvées, et la chasse est finie.' },
  { id: 'trois', titre: 'Trois choses', texte: 'Trouvez trois choses qui commencent par le son du jour. Dites-les en faisant durer le début.' },
  { id: 'etiquette', titre: 'Le mot sur la chose', texte: 'Écrivez un mot qu’il sait lire sur un papier, et posez-le au bon endroit. Un salami en papier dans le frigo fait très bien l’affaire.' },
  { id: 'histoire', titre: 'Une histoire, pour le plaisir', texte: 'Lisez une histoire à voix haute, sans rien demander. C’est ce moment qui donne envie de lire.' },
];
const G = Object.fromEntries(GENERALES.map((g) => [g.id, g]));
const fiche = (p, q) => p.fiches[(estSon(q) ? 'son:' : q.includes(' ') ? 'phrase:' : DIRE[q] ? 'syl:' : 'mot:') + q];
/** Le texte suit le réglage du profil, et reste neutre par défaut. */
export const accord = (p, il, elle, neutre) => (p.genre === 'il' ? il : p.genre === 'elle' ? elle : neutre);
export const sujet = (p) => (p.nom || '').trim() || 'Votre enfant';
export const pluriel = (n, mot) => `${n} ${n > 1 ? mot.split(' ').map((m) => (/[sx]$/.test(m) ? m : m + 's')).join(' ') : mot}`;
/** Les confusions, de la plus fréquente à la moins fréquente : m pris pour n et n pris pour m comptent ensemble. */
export function confusions(p) {
  const C = {}; for (const [k, f] of Object.entries(p.fiches)) { const q = k.slice(k.indexOf(':') + 1); if (!estSon(q) && !DIRE[q]) continue; for (const [x, n] of Object.entries(f.conf || {})) { if (estSon(q) !== estSon(x)) continue; const cle = [q, x].sort().join('|'); C[cle] = (C[cle] || 0) + n; } }
  return Object.entries(C).map(([k, n]) => { const [x, y] = k.split('|'), fx = fiche(p, x), fy = fiche(p, y); return { x, y, n, passee: !!(fx && fx.solide && fy && fy.solide), pourquoi: pourquoi(x, y) }; }).sort((u, v) => v.n - u.n);
}
const tenu = (f) => !!f && f.dern.length >= 4 && bons(f) >= .8 * f.dern.length;
export const motsLus = (p) => Object.keys(MOTS).filter((m) => (fiche(p, m) || {}).ok > 0), phrasesLues = (p) => PHRASES.map((x) => x.texte).filter((t) => (fiche(p, t) || {}).ok > 0);
/** Où on en est, en une ou deux phrases, sans jamais juger. */
export function resume(p) {
  const S = p.eu.filter(estSon), Y = p.eu.filter((q) => DIRE[q]), sol = S.filter((q) => (fiche(p, q) || {}).solide).length, M = motsLus(p).length;
  if (!S.length) return `${sujet(p)} n’a pas encore rencontré les Sonimaux.`;
  return `${sujet(p)} joue avec ${pluriel(S.length, 'son')}${Y.length ? ` et ${pluriel(Y.length, 'syllabe')}` : ''}${sol ? `, dont ${pluriel(sol, 'son solide')}` : ''}.${M ? ` ${pluriel(M, 'mot lu')} sans aide.` : ''}`;
}
/** Le conseil du moment : { cas, phrase, titre, texte }. */
export function conseil(p, jour) {
  const S = p.eu.filter(estSon), Y = p.eu.filter((q) => DIRE[q]), der = p.seances.at(-1), rend = (cas, phrase, g, texte) => ({ cas, phrase, titre: g.titre, texte: texte || g.texte });
  if (!der) return rend('debut', `La première séance dure ${p.regl.duree === 5 ? 'cinq' : p.regl.duree === 15 ? 'quinze' : 'dix'} minutes. Restez à côté : ses rires et vos questions comptent.`, G.bruits);
  const c = confusions(p).find((x) => x.n >= 3 && !x.passee);
  if (c) return rend('confusion', `${accord(p, 'Il', 'Elle', sujet(p))} confond « ${c.x} » et « ${c.y} ». C’est courant. ${c.pourquoi}`, G.miroir, GESTES[[c.x, c.y].sort().join('-')] || (estSon(c.x) ? `Dites « ${FICHES[c.x] ? tient(c.x) : c.x} » et « ${tient(c.y)} » devant un miroir, et regardez la bouche. L’un fait la bouche sans le son, l’autre devine.` : `Dites « ${c.x} » et « ${c.y} » très lentement. Demandez ce qui change : le début ou la fin ?`));
  const fragiles = Y.filter((q) => { const f = fiche(p, q); return f && f.dern.length >= 3 && bons(f) < .7 * f.dern.length; });
  if (S.length > 1 && S.every((q) => tenu(fiche(p, q))) && fragiles.length > 1) return rend('syllabes', 'Les sons sont là. Les coller ensemble demande encore du temps.', G.tortue, `Dites « ${sonsDe(fragiles[0]).map((s) => s.repeat(3)).join('')} » très lentement, sans couper. L’enfant devine, puis c’est son tour.`);
  if (ecart(der.jour, jour) >= 7) return rend('pause', 'Une pause ne fait pas tout perdre. La prochaine séance commence par du connu.', G.cuisine);
  if (der.jour === jour && der.nouveau && der.nouveau.length) { const q = der.nouveau.at(-1); return rend('nouveau', `Le son du jour est « ${q} ». Dites le son, pas le nom de la lettre. ${FICHES[q].bouche}`, G.trois, FICHES[q].jeu); }
  if (motsLus(p).length >= 5) return rend('mots', `${sujet(p)} déchiffre de vrais mots, sans les deviner.`, G.etiquette, `Écrivez « ${motsLus(p).at(-1)} » sur un papier et cachez-le à table. L’enfant le trouve, le lit, et le pose au bon endroit.`);
  return rend('bien', 'Tout tient. Rien à faire de plus.', G.histoire);
}
const tient = (s) => ('ptdbcg'.includes(s) ? s + 'a' : s.length > 1 ? s : s.repeat(3));
