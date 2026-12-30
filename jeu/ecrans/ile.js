// ile.js — la plage où vivent les amis attrapés, les syllabes nées et les mots lus
import { S, $, $$, scene, gen, nouvelEcran, hasard, ecritSeul, pose, consigne, sonDe, anime, vetu, auLit, regle, zik, points, dit } from '../outils.js';
import { estSon, MOTS, DIRE, PRENOMS, nouvelle } from '../contenu.js';
import { E, garde, a, lettres, profils, change } from '../etat.js';
import { PERSO } from '../banque.js';
import { bete, oeuf, OBJET, NOMS, ico } from '../dessins.js';
import { farce } from '../ecrans/mot.js';
import { leLabo } from '../ecrans/labo.js';
import { joue, endormie } from '../parcours.js';
import { ronfle } from './dodo.js';
import { PERSOS, acteur } from '../scenes.js';
import { rencontre } from './rencontres.js';
const objets = (M) => M.map((m) => `<button data-m="${m}" aria-label="${m}">${OBJET[m]}</button>`).join('');
const profil = () => profils().length < 2 ? '' : `<div class="qui">${profils().map((p) => `<button data-id="${p.id}" aria-pressed="${p.id === E.id}" aria-label="${p.nom.replace(/["<&]/g, '') || NOMS[p.animal]}">${bete(p.animal)}</button>`).join('')}</div>`;
const numero = (b) => { const p = b.dataset.p; if (!p) return farce(b, b.dataset.m); anime(b, hasard(['saute', 'toupie', 'gelee']), 800); S.parle(hasard([PERSOS[p].salut, PERSOS[p].rit, PERSOS[p].hein])); };
export function ile(accueil = false) {
  nouvelEcran(); S.coupe(); $('#bave')?.remove(); consigne(null); $('#bIle').hidden = true; points();
  const L = lettres(), SY = Object.keys(DIRE), M = Object.keys(MOTS).filter(a), amis = PRENOMS.filter((p) => a(PERSOS[p].nom)), labo = L.length >= 3, nuit = endormie(), habit = nuit ? auLit : vetu; document.body.classList.toggle('nuit', nuit);
  pose(`<div class="titre"><h1>Les Sonimaux</h1>${L.length ? '' : '<p>Des créatures se cachent sur l’île. Écoute leur cri, et attrape-les !</p>'}</div>${profil()}
    <div class="plage">${(L.length ? L : ['s', 'a', 'm']).map((l) => `<button data-q="${l}" aria-label="${L.length ? NOMS[l] : 'Sonimal'}"${nuit ? ' class="dort"' : ''}>${habit(l)}</button>`).join('')}${amis.length ? '' : objets(M)}</div>${amis.length ? `<div class="plage bande">${objets(M)}${amis.map((p) => `<button data-p="${p}" aria-label="${PERSOS[p].nom}">${acteur(p)}</button>`).join('')}</div>` : ''}
    <div class="actions">${nuit ? '' : `<button id="go" class="gros">${ico('jouer')}<span>${L.length ? 'Continuer' : 'Jouer'}</span></button>`}${labo ? `<button id="labo" class="gros bis">${ico('labo')}<span>Labo</span></button>` : ''}</div>
    ${L.length ? `<div class="nid" aria-label="Les syllabes">${SY.map((q) => a(q) ? `<button data-q="${q}" aria-label="${q}">${bete(q)}</button>` : `<span>${oeuf('#e9cfa2', '#e2bf8a')}</span>`).join('')}</div>` : ''}`, 'ile');
  ecritSeul(nuit ? 'L’île dort jusqu’à la prochaine séance.' : ''); let reveils = 0;
  if (!nuit) $('#go').onclick = () => { S.reveille(); S.fx.tap(); joue(); }; zik(!nuit);
  if (labo) $('#labo').onclick = () => { S.reveille(); S.fx.tap(); leLabo(); };
  // on touche : la bête crie son son ; on insiste : elle est chatouilleuse, et change de chapeau
  $$('[data-q]', scene).forEach((b) => { let n = 0; const q = b.dataset.q; b.onclick = () => { S.reveille(); if (nuit && estSon(q)) { anime(b, 'saute', 700); if (!reveils++ && nouvelle('x')) dit('Chut ! Ils dorment.'); else ronfle(q, 700); return; } zik(!nuit); anime(b, hasard(['saute', 'toupie', 'gelee']), 800); n++; if (!estSon(q) || n % 2) sonDe(q); else S.parle(hasard(PERSO[q])); if (E.chap && estSon(q) && n > 1) { E.tete[q] = ((E.tete[q] ?? -1) + 2) % (E.chap + 1) - 1; garde(); b.innerHTML = vetu(q); } }; });
  const g0 = gen, vie = setInterval(() => { if (g0 !== gen) return clearInterval(vie); const t = $$('.plage button:not(.dort)'); if (t.length) anime(hasard(t), hasard(['saute', 'gelee', 'toupie']), 800); }, 2400);
  // on touche un mot lu ou un personnage : il fait son numéro, ou il va embêter un voisin
  $$('.qui button').forEach((b) => { b.onclick = () => { S.reveille(); change(b.dataset.id); regle(); S.fx.bien(); ile(); }; });
  $$('[data-m],[data-p]', scene).forEach((b) => { b.onclick = () => { const q = b.dataset.m || b.dataset.p; E.aime[q] = (E.aime[q] || 0) + 1; garde(); S.reveille(); zik(!nuit); if (!rencontre(b)) numero(b); }; });
}
