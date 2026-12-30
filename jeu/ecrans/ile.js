// ile.js — la plage où vivent les amis attrapés, les syllabes nées et les mots lus
import { S, $, $$, scene, gen, nouvelEcran, hasard, ecritSeul, pose, consigne, sonDe, anime, vetu, zik, points } from '../outils.js';
import { estSon, MOTS, DIRE, FIN, PRENOMS } from '../contenu.js';
import { E, garde, a, lettres } from '../etat.js';
import { PERSO } from '../banque.js';
import { bete, oeuf, OBJET, NOMS, ico } from '../dessins.js';
import { farce } from '../ecrans/mot.js';
import { leLabo } from '../ecrans/labo.js';
import { joue } from '../parcours.js';
import { PERSOS, acteur } from '../scenes.js';
import { rencontre } from './rencontres.js';
const objets = (M) => M.map((m) => `<button data-m="${m}" aria-label="${m}">${OBJET[m]}</button>`).join('');
const numero = (b) => { const p = b.dataset.p; if (!p) return farce(b, b.dataset.m); anime(b, hasard(['saute', 'toupie', 'gelee']), 800); S.parle(hasard([PERSOS[p].salut, PERSOS[p].rit, PERSOS[p].hein])); };
export function ile(accueil = false) {
  nouvelEcran(); S.coupe(); $('#bave')?.remove(); consigne(null); $('#bIle').hidden = true; points();
  const L = lettres(), SY = Object.keys(DIRE), M = Object.keys(MOTS).filter(a), amis = PRENOMS.filter((p) => a(PERSOS[p].nom)), labo = L.length >= 3;
  pose(`<div class="titre"><h1>Les Sonimaux</h1>${L.length ? '' : '<p>Des créatures se cachent sur l’île. Écoute leur cri, et attrape-les !</p>'}</div>
    <div class="plage">${(L.length ? L : ['s', 'a', 'm']).map((l) => `<button data-q="${l}" aria-label="${L.length ? NOMS[l] : 'Sonimal'}">${vetu(l)}</button>`).join('')}${amis.length ? '' : objets(M)}</div>${amis.length ? `<div class="plage bande">${objets(M)}${amis.map((p) => `<button data-p="${p}" aria-label="${PERSOS[p].nom}">${acteur(p)}</button>`).join('')}</div>` : ''}
    <div class="actions"><button id="go" class="gros">${ico('jouer')}<span>${E.pas === 0 ? 'Jouer' : E.pas >= FIN ? 'Rejouer' : 'Continuer'}</span></button>${labo ? `<button id="labo" class="gros bis">${ico('labo')}<span>Labo</span></button>` : ''}</div>
    ${L.length ? `<div class="nid" aria-label="Les syllabes">${SY.map((q) => a(q) ? `<button data-q="${q}" aria-label="${q}">${bete(q)}</button>` : `<span>${oeuf('#e9cfa2', '#e2bf8a')}</span>`).join('')}</div>` : ''}`, 'ile');
  ecritSeul('');
  $('#go').onclick = () => { S.reveille(); S.fx.tap(); joue(); }; zik(true);
  if (labo) $('#labo').onclick = () => { S.reveille(); S.fx.tap(); leLabo(); };
  // on touche : la bête crie son son ; on insiste : elle est chatouilleuse, et change de chapeau
  $$('[data-q]', scene).forEach((b) => { let n = 0; const q = b.dataset.q; b.onclick = () => { S.reveille(); zik(true); anime(b, hasard(['saute', 'toupie', 'gelee']), 800); n++; if (!estSon(q) || n % 2) sonDe(q); else S.parle(hasard(PERSO[q])); if (E.chap && estSon(q) && n > 1) { E.tete[q] = ((E.tete[q] ?? -1) + 2) % (E.chap + 1) - 1; garde(); b.innerHTML = vetu(q); } }; });
  const g0 = gen, vie = setInterval(() => { if (g0 !== gen) return clearInterval(vie); const t = $$('.plage button'); if (t.length) anime(hasard(t), hasard(['saute', 'gelee', 'toupie']), 800); }, 2400);
  // on touche un mot lu ou un personnage : il fait son numéro, ou il va embêter un voisin
  $$('[data-m],[data-p]', scene).forEach((b) => { b.onclick = () => { S.reveille(); zik(true); if (!rencontre(b)) numero(b); }; });
}
