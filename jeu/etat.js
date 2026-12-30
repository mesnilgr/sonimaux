// etat.js — ce que le jeu retient, dans ce navigateur seulement. Des profils, et une fiche par chose apprise.
import { TOUT, DIRE, MOTS, PARCOURS, APERCU, estSon } from './contenu.js';
import { repondre, vierge } from './revision.js';
export const CLE = 'sonimaux.v2', ANCIENNE = 'sonimaux.v1';
export const jourDe = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const neuf = (id = 'p1') => ({ id, nom: '', genre: '', animal: 'a', pas: 0, eu: [], fiches: {}, etoiles: 0, chap: 0, tete: {}, zoo: [], aime: {}, regl: { duree: 10, parJour: 1, musique: .3, voix: 1, bruits: .8, calme: null, capitales: false }, seances: [], cours: null, premier: false, reveil: 0 });
const nom = (q) => (estSon(q) ? 'son:' : q.includes(' ') ? 'phrase:' : MOTS[q] ? 'mot:' : DIRE[q] ? 'syl:' : 'mot:') + q; // « a » le son n'est pas « a » le mot
const objet = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const entier = (x) => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);

/** Une partie de l'ancienne version, reprise telle quelle : même place, mêmes amis, mêmes chapeaux. */
export function convertir(v1) {
  if (!objet(v1)) throw new Error('partie illisible');
  const p = neuf(); p.pas = entier(v1.pas); p.eu = Array.isArray(v1.eu) ? v1.eu.filter((q) => typeof q === 'string') : [];
  p.etoiles = entier(v1.etoiles); p.chap = entier(v1.chap); p.tete = objet(v1.tete) ? { ...v1.tete } : {}; if (v1.mus === false) p.regl.musique = 0;
  for (const [q, s] of Object.entries(objet(v1.st) ? v1.st : {})) if (Array.isArray(s)) {
    const [ok, rate, suite] = s.map(entier); p.fiches[nom(q)] = { ...vierge(), ok, rate, suite: suite || 0, dern: Array(Math.min(suite || 0, 10)).fill(1), boite: suite >= 3 ? 2 : 1 };
  }
  return { v: 2, actif: p.id, profils: [complete(p)] };
}
/** Ajoute à un profil d'avant ce que les versions suivantes attendent. Rien n'est perdu : les fiches sans palier en reçoivent un, à revoir aujourd'hui. */
export function complete(x) {
  const p = { ...neuf(), ...x }; p.regl = { ...neuf().regl, ...(objet(x.regl) ? x.regl : {}) }; if (x.mus === false) p.regl.musique = 0; delete p.mus; for (const k of ['seances', 'eu', 'zoo']) if (!Array.isArray(p[k])) p[k] = [];
  p.fiches = Object.fromEntries(Object.entries(objet(p.fiches) ? p.fiches : {}).filter(([, f]) => objet(f)).map(([k, f]) => [k, { ...vierge(), ...f, boite: f.boite ?? (f.suite >= 3 ? 2 : 1) }]));
  p.premier = !!(p.premier || p.pas || p.eu.length); return p; // celui qui joue déjà n'a pas de premier jour
}
/** Lit la partie. Rien d'illisible n'est effacé : l'ancienne clé reste en place, une partie v2 abîmée est mise de côté. */
export function lire(boite) {
  const cherche = (k) => { try { return JSON.parse(boite.getItem(k) || 'null'); } catch (e) { return undefined; } };
  const t = cherche(CLE);
  if (objet(t) && Array.isArray(t.profils) && t.profils.every(objet) && t.profils.length) { t.profils = t.profils.map(complete); return t; }
  if (t !== null) try { boite.setItem(CLE + '.abime', boite.getItem(CLE)); } catch (e) { /* plein */ }
  try { const v1 = cherche(ANCIENNE); if (v1) return convertir(v1); } catch (e) { /* on repart à neuf */ }
  return { v: 2, actif: 'p1', profils: [neuf()] };
}

let T; try { T = lire(localStorage); } catch (e) { T = { v: 2, actif: 'p1', profils: [neuf()] }; } // sans mémoire, la partie vit le temps de la page
/** Le profil qui joue. */
export let E = T.profils.find((p) => p.id === T.actif) || T.profils[0];
// l'aperçu commence après l'étape 4, et ne touche jamais à la partie enregistrée
if (APERCU) { const n = PARCOURS.findIndex((p) => p[0] === 'etape' && p[1] === 4) + 1; E = { ...neuf(), premier: true, pas: n, chap: 4, eu: PARCOURS.slice(0, n).filter((p) => ['lettre', 'syl', 'mot'].includes(p[0])).map((p) => p[1]) }; }
export const garde = () => { if (APERCU) return; try { localStorage.setItem(CLE, JSON.stringify(T)); } catch (e) { /* partie sans mémoire */ } };
/** Recommence ce profil ; ses réglages restent. */
export const recommence = () => { E = { ...neuf(E.id), nom: E.nom, genre: E.genre, animal: E.animal, regl: E.regl }; T.profils = T.profils.map((p) => (p.id === E.id ? E : p)); garde(); };
export const a = (q) => E.eu.includes(q), gagne = (q) => { if (!a(q)) E.eu.push(q); garde(); };
export const lettres = () => TOUT.filter(a), syllabes = () => E.eu.filter((q) => DIRE[q]);
export const fiche = (q) => E.fiches[nom(q)];
/**
 * Une réponse : juste du premier coup, ou à revoir. avec : ce qu'il a choisi à la place ; aide : il a fallu l'aider ; cartes : combien de choix.
 * entendre : il recompose un mot qu'il vient d'entendre. C'est un autre savoir que lire : on le garde à part.
 */
export function note(q, bien, { avec = '', aide = false, cartes = 4, entendre = false } = {}) {
  const k = nom(q), jour = jourDe(), s = E.cours;
  if (entendre) { const f = { ...vierge(), ...E.fiches[k] }; f.ent = [(f.ent?.[0] || 0) + (bien ? 1 : 0), (f.ent?.[1] || 0) + 1]; E.fiches[k] = f; }
  else E.fiches[k] = repondre(E.fiches[k], { bien, jour, avec, aide, cartes });
  if (s) { s.total++; if (bien) { s.justes++; s.rates = 0; } else { s.rates++; s.dur = [...new Set([...(s.dur || []), q])]; } }
  garde();
}
export const metFiche = (q, f) => { E.fiches[nom(q)] = f; };
/** Les jeux du même site partagent leurs progrès. On n'écrit que sa part ; aucun prénom n'y figure. */
export function publie(etatDe) {
  if (APERCU) return; try {
    const lu = JSON.parse(localStorage.getItem('mesnil.progres') || '{}'); if (!objet(lu)) return; if (!objet(lu.jeux)) lu.jeux = {};
    lu.jeux.sonimaux = { nom: 'Les Sonimaux', maj: Date.now(), sons: Object.fromEntries(lettres().map((q) => [q, { etat: etatDe(fiche(q)) }])),
      mots: Object.fromEntries(E.eu.filter((q) => MOTS[q] && fiche(q)).map((q) => ['fr:' + q, { mot: q, lang: 'fr', ok: fiche(q).ok, rate: fiche(q).rate }])) };
    localStorage.setItem('mesnil.progres', JSON.stringify(lu));
  } catch (e) { /* illisible ou plein : on n'y touche pas */ }
}

/* ---------- plusieurs enfants, une sauvegarde ---------- */
export const PROFILS_MAX = 4;
export const profils = () => T.profils, sauvee = () => T.sauve || '';
export function change(id) { const p = T.profils.find((x) => x.id === id); if (!p || APERCU) return; E = p; T.actif = id; garde(); }
export function ajoute() { if (T.profils.length >= PROFILS_MAX || APERCU) return; let n = 1; while (T.profils.some((p) => p.id === 'p' + n)) n++; const pris = T.profils.map((p) => p.animal); T.profils.push({ ...neuf('p' + n), animal: TOUT.find((l) => !pris.includes(l)) || 'a' }); change('p' + n); }
/** Efface le profil actif. Le dernier est vidé, jamais supprimé. */
export function efface() { if (T.profils.length < 2) { E = neuf(E.id); T.profils = [E]; } else { T.profils = T.profils.filter((p) => p.id !== E.id); E = T.profils[0]; T.actif = E.id; } garde(); }
export const aSauver = (voix = {}) => JSON.stringify({ format: 'sonimaux', fait: jourDe(), partie: { v: 2, actif: T.actif, profils: T.profils }, voix });
export const noteSauvegarde = () => { T.sauve = jourDe(); garde(); };
/** Lit un fichier de sauvegarde sans rien toucher. Lève une phrase claire s'il n'est pas bon. */
export function verifie(texte) {
  let x; try { x = JSON.parse(texte); } catch (e) { throw new Error('Ce fichier est abîmé : il ne se lit pas. Rien n’a changé.'); }
  if (!objet(x) || x.format !== 'sonimaux') throw new Error('Ce fichier ne vient pas des Sonimaux. Rien n’a changé.');
  const t = x.partie; if (!objet(t) || !Array.isArray(t.profils) || !t.profils.length || t.profils.length > PROFILS_MAX || !t.profils.every((p) => objet(p) && typeof p.id === 'string' && Array.isArray(p.eu) && p.eu.every((q) => typeof q === 'string') && Number.isInteger(p.pas) && p.pas >= 0 && objet(p.fiches)) || new Set(t.profils.map((p) => p.id)).size !== t.profils.length) throw new Error('Il manque des morceaux dans cette sauvegarde. Rien n’a changé.');
  if (!objet(x.voix || {})) throw new Error('Les voix de cette sauvegarde sont abîmées. Rien n’a changé.');
  return { fait: typeof x.fait === 'string' ? x.fait : '', partie: { v: 2, actif: t.actif, profils: t.profils.map((p) => { const q = complete(p); q.nom = String(q.nom || '').slice(0, 20); q.genre = ['il', 'elle'].includes(q.genre) ? q.genre : ''; if (!TOUT.includes(q.animal)) q.animal = 'a'; q.eu = q.eu.filter((y) => y.length < 80); return q; }) }, voix: x.voix || {} };
}
/** Remplace la partie par celle d'un fichier vérifié. L'ancienne reste de côté sur l'appareil. */
export function remet(partie) { if (APERCU) return; try { localStorage.setItem(CLE + '.avant', JSON.stringify(T)); } catch (e) { /* plein */ } T = partie; E = T.profils.find((p) => p.id === T.actif) || T.profils[0]; T.actif = E.id; garde(); }
/** Commence à un son choisi : tout ce qui le précède est marqué connu, et reviendra une fois pour vérifier. */
export function commenceA(son, sautee) {
  const i = Math.max(0, PARCOURS.findIndex((p) => p[0] === 'lettre' && p[1] === son)), avant = PARCOURS.slice(0, i), appris = PARCOURS.filter((p) => ['lettre', 'syl', 'mot'].includes(p[0])).map((p) => p[1]), su = avant.filter((p) => ['lettre', 'syl', 'mot'].includes(p[0])).map((p) => p[1]);
  E.eu = [...su, ...E.eu.filter((q) => !appris.includes(q))]; su.forEach((q) => { if (!fiche(q)) metFiche(q, sautee(jourDe())); });
  E.pas = i; E.chap = Math.max(E.chap, avant.filter((p) => p[0] === 'etape').length); E.premier = true; E.cours = null; E.reveil = Date.now(); garde();
}
