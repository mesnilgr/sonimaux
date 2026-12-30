// labo.js — mélanger deux Sonimaux, pour rire
import { S, $, $$, nouvelEcran, sur1, dit, ecritSeul, pose, consigne, fond, sonDe, anime, zik } from '../outils.js';
import { estVoyelle, DIRE } from '../contenu.js';
import { a, gagne, lettres } from '../etat.js';
import { bete } from '../dessins.js';
export function leLabo() {
  nouvelEcran(); S.coupe(); zik(false); $('#bIle').hidden = false; let choix = [], occupe = false; const L = lettres();
  pose(`<div class="cuve"><div class="res"></div><div class="fentes"><i></i><i></i></div></div><div class="cartes petites">${L.map((l) => `<button data-l="${l}" aria-label="${l}">${bete(l)}</button>`).join('')}</div>`, 'labo');
  const phrase = 'Choisis deux Sonimaux, et mélange-les !'; consigne(() => dit(phrase)); dit(phrase);
  $$('.cartes button').forEach((b) => { b.onclick = async () => {
    if (occupe) return; if (!choix.length) { $('.res').innerHTML = ''; $$('.fentes i').forEach((i) => { i.innerHTML = ''; }); }
    choix.push(b.dataset.l); $$('.fentes i')[choix.length - 1].innerHTML = bete(b.dataset.l); if (choix.length < 2) return void sonDe(b.dataset.l);
    occupe = true; const [x, y] = choix, R = $('.res'), q = x + y; anime($('.cuve'), 'tremble', 900); await fond(q, 480);
    if (DIRE[q]) { S.fx.eclot(); R.innerHTML = `<div class="nait ne">${bete(q)}</div>`; await sonDe(q); if (!a(q)) gagne(q); ecritSeul('Ça se lit !'); }
    else if (estVoyelle(x) && (y === 's' || y === 'l')) { S.fx.eclot(); R.innerHTML = `<div class="nait envers">${bete(q)}</div>`; S.fx.prout(); await dit('Oh ! À l’envers, il marche à reculons.'); await fond(q, 350); }
    else if (x === y) { R.innerHTML = `<div class="nait geant">${bete(x)}</div>`; S.fx.boing(); await sur1(() => S.cri(x, 1800)); await dit('Un géant !'); }
    else { S.fx.prout(); R.innerHTML = '<div class="pouf"></div>'; await dit('Pouf ! Ces deux-là ne font pas de syllabe.'); }
    choix = []; occupe = false;
  }; });
}
