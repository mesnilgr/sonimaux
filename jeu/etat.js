// etat.js — ce que le jeu retient, dans ce navigateur seulement. Des profils, et une fiche par chose apprise.
import { TOUT, DIRE, MOTS, PARCOURS, APERCU, estSon } from './contenu.js';
export const CLE = 'sonimaux.v2', ANCIENNE = 'sonimaux.v1';
export const jourDe = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const neuf = (id = 'p1') => ({ id, nom: '', pas: 0, eu: [], fiches: {}, etoiles: 0, chap: 0, tete: {}, mus: true, zoo: [] });
const nom = (q) => (estSon(q) ? 'son:' : q.includes(' ') ? 'phrase:' : MOTS[q] ? 'mot:' : DIRE[q] ? 'syl:' : 'mot:') + q; // « a » le son n'est pas « a » le mot
const vierge = () => ({ ok: 0, rate: 0, suite: 0, dern: [], jours: [] });
const objet = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const entier = (x) => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);

/** Une partie de l'ancienne version, reprise telle quelle : même place, mêmes amis, mêmes chapeaux. */
export function convertir(v1) {
  if (!objet(v1)) throw new Error('partie illisible');
  const p = neuf(); p.pas = entier(v1.pas); p.eu = Array.isArray(v1.eu) ? v1.eu.filter((q) => typeof q === 'string') : [];
  p.etoiles = entier(v1.etoiles); p.chap = entier(v1.chap); p.tete = objet(v1.tete) ? { ...v1.tete } : {}; p.mus = v1.mus !== false;
  for (const [q, s] of Object.entries(objet(v1.st) ? v1.st : {})) if (Array.isArray(s)) {
    const [ok, rate, suite] = s.map(entier); p.fiches[nom(q)] = { ...vierge(), ok, rate, suite: suite || 0, dern: Array(Math.min(suite || 0, 10)).fill(1) };
  }
  return { v: 2, actif: p.id, profils: [p] };
}
/** Lit la partie. Rien d'illisible n'est effacé : l'ancienne clé reste en place, une partie v2 abîmée est mise de côté. */
export function lire(boite) {
  const cherche = (k) => { try { return JSON.parse(boite.getItem(k) || 'null'); } catch (e) { return undefined; } };
  const t = cherche(CLE);
  if (objet(t) && Array.isArray(t.profils) && t.profils.every(objet) && t.profils.length) { t.profils = t.profils.map((p) => ({ ...neuf(), ...p })); return t; }
  if (t !== null) try { boite.setItem(CLE + '.abime', boite.getItem(CLE)); } catch (e) { /* plein */ }
  try { const v1 = cherche(ANCIENNE); if (v1) return convertir(v1); } catch (e) { /* on repart à neuf */ }
  return { v: 2, actif: 'p1', profils: [neuf()] };
}

let T; try { T = lire(localStorage); } catch (e) { T = { v: 2, actif: 'p1', profils: [neuf()] }; } // sans mémoire, la partie vit le temps de la page
/** Le profil qui joue. */
export let E = T.profils.find((p) => p.id === T.actif) || T.profils[0];
// l'aperçu commence après l'étape 4, et ne touche jamais à la partie enregistrée
if (APERCU) { const n = PARCOURS.findIndex((p) => p[0] === 'etape' && p[1] === 4) + 1; E = { ...neuf(), pas: n, chap: 4, eu: PARCOURS.slice(0, n).filter((p) => ['lettre', 'syl', 'mot'].includes(p[0])).map((p) => p[1]) }; }
export const garde = () => { if (APERCU) return; try { localStorage.setItem(CLE, JSON.stringify(T)); } catch (e) { /* partie sans mémoire */ } };
/** Recommence ce profil ; ses réglages restent. */
export const recommence = () => { E = { ...neuf(E.id), nom: E.nom, mus: E.mus }; T.profils = T.profils.map((p) => (p.id === E.id ? E : p)); garde(); };
export const a = (q) => E.eu.includes(q), gagne = (q) => { if (!a(q)) E.eu.push(q); garde(); };
export const lettres = () => TOUT.filter(a), syllabes = () => E.eu.filter((q) => DIRE[q]);
export const fiche = (q) => E.fiches[nom(q)];
/** Une réponse : juste du premier coup, ou à revoir. */
export function note(q, bien) {
  const f = E.fiches[nom(q)] || (E.fiches[nom(q)] = vierge()), j = jourDe();
  if (bien) { f.ok++; f.suite++; if (f.jours.at(-1) !== j) f.jours = [...f.jours, j].slice(-5); } else { f.rate++; f.suite = 0; }
  f.dern = [...f.dern, bien ? 1 : 0].slice(-10); garde();
}
