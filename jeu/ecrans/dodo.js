// dodo.js — la vraie fin : une réussite facile, tout le monde bâille, et l'île s'endort
import { S, $, $$, pause, sur1, dit, pose, consigne, etoile, anime, auLit, zik, ecritSeul } from '../outils.js';
import { estSon, DIRE, nouvelle } from '../contenu.js';
import { E, garde, fiche, lettres, publie } from '../etat.js';
import { REGLES, plusSur, etat } from '../revision.js';
import { ico } from '../dessins.js';
import { question } from './gobe.js';
import { ile } from './ile.js';
/** Un ronflement : son propre son, tout bas. */
export const ronfle = (l, ms = 1100) => sur1(() => S.cri(l, ms, .28));
export async function dodo() {
  const facile = plusSur(E.eu.filter((q) => estSon(q) || DIRE[q]), fiche); if (facile) await question(facile, false, { simple: true });
  const s = E.cours; if (s) { s.fini = Date.now(); s.min = Math.round(s.min * 10) / 10; delete s.faits; delete s.facile; delete s.rates; E.seances = [...E.seances, s].slice(-REGLES.gardees); E.cours = null; } garde(); publie(etat);
  S.fx.bien(); etoile(4); const L = lettres(); consigne(null); zik(false);
  pose(`<div class="ronde">${L.map((l) => `<button data-q="${l}" aria-label="dodo">${auLit(l)}</button>`).join('')}</div><div class="actions"></div>`, 'dodo'); document.body.classList.add('nuit');
  $$('.ronde button').forEach((b, i) => { setTimeout(() => anime(b, 'baille', 1500), i * 260); }); await dit(nouvelle('Oh, tout le monde bâille ! C’est l’heure du dodo.', 'Bravo ! Tout le monde est content de t’avoir revu.'));
  $('.actions').innerHTML = `<button id="ret" class="gros bis">${ico('maison')}<span>Voir l’île</span></button>`; $('#ret').onclick = () => ile();
  $$('.ronde button').forEach((b) => { b.classList.add('dort'); b.onclick = () => { anime(b, 'saute', 700); ronfle(b.dataset.q, 700); }; });
  for (const b of $$('.ronde button')) { anime(b, 'ronfle', 1400); await ronfle(b.dataset.q); await pause(120); }
  if (nouvelle('x')) await dit('Bonne nuit, les Sonimaux ! À la prochaine fois.'); ecritSeul('');
}
