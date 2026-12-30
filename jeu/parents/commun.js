// commun.js — ce que plusieurs pages partagent : une date lisible, un texte sûr, les quatre états avec leur forme
import { DIRE, SONS, estSon } from '../contenu.js';
import { a, fiche, jourDe } from '../etat.js';
import { etat, plus } from '../revision.js';
export const sur = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const quand = (j) => { if (!j) return ''; const t = jourDe(); if (j === t) return 'aujourd’hui'; if (j === plus(t, -1)) return 'hier'; if (j === plus(t, 1)) return 'demain'; const [y, m, d] = j.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', ...(y !== +t.slice(0, 4) ? { year: 'numeric' } : {}) }); };
/** Quatre états, chacun avec un mot et une forme : jamais la couleur seule. */
export const ETATS = {
  non: { nom: 'Pas encore rencontré', dit: 'Le jeu ne l’a pas présenté.', ico: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3.4 3.4"/>' },
  decouvert: { nom: 'Découvert', dit: 'Rencontré, encore hésitant.', ico: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>' },
  solide: { nom: 'Solide', dit: '9 bonnes réponses sur 10, sur deux jours différents.', ico: '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M7 12.5l3.5 3.5L17 9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' },
  revoir: { nom: 'À revoir', dit: 'Était solide, vient d’être raté deux fois.', ico: '<path d="M19 12a7 7 0 1 1-2.2-5.1M17 2.5v5h-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' },
};
export const etatDe = (q) => etat(fiche(q), a(q));
export const marque = (e) => `<span class="etat e-${e}"><svg viewBox="0 0 24 24" aria-hidden="true">${ETATS[e].ico}</svg>${ETATS[e].nom}</span>`;
export const CON = Object.keys(SONS).filter((s) => SONS[s].type === 'consonne'), VOYL = Object.keys(SONS).filter((s) => SONS[s].type === 'voyelle');
export const SYL = Object.keys(DIRE), son = estSon;
