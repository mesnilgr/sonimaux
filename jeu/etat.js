// etat.js — ce que le jeu retient, dans ce navigateur seulement. Des profils, et une fiche par chose apprise.
import { TOUT, DIRE, MOTS, PARCOURS, APERCU, estSon } from './contenu.js';
import { repondre, vierge } from './revision.js';
export const CLE = 'sonimaux.v2', ANCIENNE = 'sonimaux.v1';
export const jourDe = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const neuf = (id = 'p1') => ({ id, nom: '', pas: 0, eu: [], fiches: {}, etoiles: 0, chap: 0, tete: {}, mus: true, zoo: [], regl: { duree: 10, parJour: 1 }, seances: [], cours: null, premier: false, reveil: 0 });
const nom = (q) => (estSon(q) ? 'son:' : q.includes(' ') ? 'phrase:' : MOTS[q] ? 'mot:' : DIRE[q] ? 'syl:' : 'mot:') + q; // « a » le son n'est pas « a » le mot
const objet = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const entier = (x) => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);

/** Une partie de l'ancienne version, reprise telle quelle : même place, mêmes amis, mêmes chapeaux. */
export function convertir(v1) {
  if (!objet(v1)) throw new Error('partie illisible');
  const p = neuf(); p.pas = entier(v1.pas); p.eu = Array.isArray(v1.eu) ? v1.eu.filter((q) => typeof q === 'string') : [];
  p.etoiles = entier(v1.etoiles); p.chap = entier(v1.chap); p.tete = objet(v1.tete) ? { ...v1.tete } : {}; p.mus = v1.mus !== false;
  for (const [q, s] of Object.entries(objet(v1.st) ? v1.st : {})) if (Array.isArray(s)) {
    const [ok, rate, suite] = s.map(entier); p.fiches[nom(q)] = { ...vierge(), ok, rate, suite: suite || 0, dern: Array(Math.min(suite || 0, 10)).fill(1), boite: suite >= 3 ? 2 : 1 };
  }
  return { v: 2, actif: p.id, profils: [complete(p)] };
}
/** Ajoute à un profil d'avant ce que les versions suivantes attendent. Rien n'est perdu : les fiches sans palier en reçoivent un, à revoir aujourd'hui. */
export function complete(x) {
  const p = { ...neuf(), ...x }; p.regl = { ...neuf().regl, ...(objet(x.regl) ? x.regl : {}) }; for (const k of ['seances', 'eu', 'zoo']) if (!Array.isArray(p[k])) p[k] = [];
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
export const recommence = () => { E = { ...neuf(E.id), nom: E.nom, mus: E.mus, regl: E.regl }; T.profils = T.profils.map((p) => (p.id === E.id ? E : p)); garde(); };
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
  if (s) { s.total++; if (bien) { s.justes++; s.rates = 0; } else s.rates++; }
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
