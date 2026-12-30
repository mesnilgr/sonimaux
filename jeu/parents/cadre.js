// cadre.js — l'espace parents : l'entrée par un appui long, les six onglets, le retour au jeu
import { S, $, $$, nouvelEcran, ecritSeul, zik, regle } from '../outils.js';
import { ile } from '../ecrans/ile.js';
import { aujourdhui } from './aujourdhui.js';
import { progres } from './progres.js';
import { maison } from './maison.js';
import { voix, memo } from './voix.js';
import { reglages } from './reglages.js';
import { methode } from './methode.js';
const D = $('#parents'), PAGES = { jour: ['Aujourd’hui', aujourdhui], progres: ['Progrès', progres], maison: ['À la maison', maison], voix: ['Les voix', voix], reglages: ['Réglages', reglages], methode: ['La méthode', methode] };
let page = 'jour';
/** Montre une page. o : ce que la page veut savoir (un message, une fiche ouverte…). */
export function va(p, o = {}) {
  const meme = page === p && D.open, haut = meme && !o.haut ? $('#page')?.scrollTop : 0; page = p;
  D.innerHTML = `<div class="tete"><h2 id="pTitre">Espace parents</h2><button id="pX" class="lien">Retour au jeu</button></div>
   <div role="tablist" aria-label="Pages" class="onglets">${Object.entries(PAGES).map(([k, [t]]) => `<button role="tab" id="t-${k}" data-page="${k}" aria-selected="${k === p}" aria-controls="page" tabindex="${k === p ? 0 : -1}">${t}</button>`).join('')}</div>
   <div role="tabpanel" id="page" aria-labelledby="t-${p}" tabindex="-1" class="page p-${p}"></div>`;
  const P = $('#page'); $('#pX').onclick = () => D.close();
  $$('[role=tab]', D).forEach((b, i, T) => { b.onclick = () => { va(b.dataset.page, { haut: true }); $('#t-' + b.dataset.page).focus(); }; b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); T[(i + d + T.length) % T.length].click(); } }; });
  PAGES[p][1](P, o, va); P.scrollTop = haut || 0; const t = $('#t-' + p); t.scrollIntoView({ block: 'nearest', inline: 'center' });
}
// un appui long de deux secondes, avec un cercle qui se remplit, pour que l'enfant n'y entre pas par hasard
let tenu = 0; const bp = $('#bPar');
const ouvre = (p = 'jour', o) => { nouvelEcran(); S.coupe(); zik(false); $('#bave')?.remove(); if (!D.open) D.showModal(); va(p, o); };
bp.onpointerdown = () => { bp.classList.add('tient'); tenu = setTimeout(() => { bp.classList.remove('tient'); ouvre(); }, 2000); };
bp.onpointerup = bp.onpointerleave = bp.onpointercancel = () => { clearTimeout(tenu); bp.classList.remove('tient'); };
bp.onclick = () => ecritSeul('Parents : gardez le doigt appuyé deux secondes.'); bp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); ouvre(); } };
D.addEventListener('close', () => { S.coupe(); regle(); ile(); });
export const quandRecu = () => { if (D.open && page === 'voix' && !$('button:disabled', D)) va('voix', { msg: 'Vos sons sont arrivés.' }); };
/** Accepter le micro recharge parfois la page : on rouvre au même endroit. */
export const reprend = () => { const l = memo(); if (l) ouvre('voix', { msg: 'Le micro vient d’être autorisé. Touchez encore « Enregistrer ».', ou: l }); };
