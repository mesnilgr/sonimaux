// chasse.js — attraper une lettre : à l’oreille, puis à l’œil
import { S, $, $$, mele, att, sur1, dit, pose, consigne, sonDe, etoile, anime } from '../outils.js';
import { SONS, TOUT } from '../contenu.js';
import { E, gagne, lettres } from '../etat.js';
import { SURPRISES } from '../gags.js';
import { bete, ecrit, TRAIT, buisson, ico } from '../dessins.js';
import { bulles } from '../ecrans/bulles.js';
const tirage = [];
function surprise(b) { // un mauvais buisson n'est pas vide : il en sort n'importe quoi
  if (!tirage.length) tirage.push(...mele(SURPRISES)); const x = tirage.pop(), d = document.createElement('div'); d.className = 'surprise'; d.innerHTML = x.svg; b.append(d); setTimeout(() => d.remove(), 1700);
  S.bruitage(x.bruit || 'rebond', S.fx.boing); if (!x.fois) { x.fois = 1; setTimeout(() => { if (b.isConnected) dit(x.dit); }, 350); }
}
export async function attrape(l) {
  // a) trois buissons crient ; un seul fait le son cherché
  const autres = mele((lettres().length >= 2 ? lettres() : TOUT).filter((x) => x !== l)).slice(0, 2), place = mele([l, ...autres]);
  pose(`<div class="modele"><button class="hp" id="hp" aria-label="Écouter le cri">${ico('oreille')}</button></div><div class="buissons">${place.map((x) => `<button data-l="${x}" aria-label="Buisson">${buisson}<span class="cache">${bete(x)}</span></button>`).join('')}</div>`, 'chasse');
  const demande = async () => { await dit('Écoute ce cri.'); anime($('#hp'), 'bat', 1000); await sonDe(l); await dit('Touche les buissons. Qui crie pareil ?'); };
  consigne(demande); $('#hp').onclick = () => { anime($('#hp'), 'bat', 1000); sonDe(l); };
  let pret = false, trompe = 0; const b0 = await att(new Promise((ok) => {
    $$('.buissons button').forEach((b) => { b.onclick = async () => {
      if (pret) return; anime(b, 'remue', 900);
      if (b.dataset.l === l) { pret = true; ok(b); } else { b.classList.add('vu'); setTimeout(() => b.classList.remove('vu'), 2600); await sur1(() => S.cri(b.dataset.l, 800)); if (!pret && !trompe++) surprise(b); }
    }; });
    demande();
  }));
  consigne(null); b0.classList.add('sort'); etoile(1); S.bruitage('rebond', S.fx.boing); await sonDe(l); S.fx.bien();
  // b) la créature montre la lettre de son ventre
  pose(`<div class="portrait"><div class="vedette">${bete(l)}</div><div class="carte" style="color:${TRAIT[l]}">${ecrit(E.regl.capitales ? `${l} ${l.toUpperCase()}` : l).svg}</div></div>`, 'montre');
  await dit(SONS[l].voici);
  anime($('.vedette'), 'saute'); await sonDe(l); anime($('.carte'), 'bat', 1000); await sonDe(l);
  await bulles(l); gagne(l); etoile(1);
}
