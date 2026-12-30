// mot.js — lire un mot, et la chose tombe du ciel
import { S, $, $$, scene, gen, mele, att, pause, dit, pose, consigne, fond, sonDe, etoile, anime, vetu, boum, boumFx } from '../outils.js';
import { estSon, estVoyelle, MOTS } from '../contenu.js';
import { E, a, gagne, lettres, syllabes, note, fiche, jourDe } from '../etat.js';
import { serie } from '../revision.js';
import { BAVE } from '../gags.js';
import { bete, ecrit, OBJET } from '../dessins.js';
import { liseGlisse } from '../ecrans/fusion.js';
export function farce(b, m) { anime(b, m === 'lama' ? 'crache' : m === 'ami' ? 'calin' : m === 'salami' ? 'toupie' : m === 'sol' ? 'secoue' : 'riffe', 1800); if (m === 'lama') S.fx.crache(); else if (m === 'ami') { S.fx.bien(); etoile(0); } else if (m === 'salami') S.fx.boing(); else if (m === 'sol') boum(b); else S.fx.riff(); }
/* chaque mot lu déclenche son grand numéro */
async function gag(m) {
  if (m === 'lama') {
    S.bruitage('crachat', S.fx.crache); await pause(350); document.body.insertAdjacentHTML('beforeend', BAVE); const B = $('#bave'), g0 = gen; dit('Oh non ! Il a craché partout ! Nettoie l’écran, vite !');
    await att(new Promise((ok) => { let reste = $$('.tache', B).length; const ote = (t) => { if (t.classList.contains('parti')) return; t.classList.add('parti'); S.fx.tap(); if (!--reste) setTimeout(ok, 350); }; B.onpointerdown = B.onpointermove = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('.tache'); if (t && (e.type === 'pointerdown' || e.buttons)) ote(t); }; setTimeout(() => { if (g0 === gen) $$('.tache', B).forEach((t, i) => setTimeout(() => ote(t), i * 250)); }, 8000); })); B.remove(); S.fx.bien(); etoile(1);
  } else if (m === 'ami') { const N = $('.nuage'); N.classList.add('enorme'); dit('Gros câlin !'); S.fx.fete(); etoile(3); await pause(2400); N.classList.remove('enorme'); await pause(400);
  } else if (m === 'salami') { // il roule sur tout le monde
    const N = $('.nuage'), D = $('.duo'); S.bruitage('rebond', S.fx.boing); N.classList.add('roule'); setTimeout(() => D?.classList.add('aplati'), 700); S.fx.chute(); await pause(2300); N.classList.remove('roule'); D?.classList.remove('aplati'); anime(D, 'gelee', 800); S.bruitage('rire', S.fx.fete); etoile(3); await pause(900);
  } else if (m === 'sol') { // le sol lâche, tout le monde tombe, et remonte
    boumFx(); scene.classList.add('croule'); await pause(700); S.fx.chute(); await pause(1700); scene.classList.remove('croule'); anime(scene, 'gelee', 800); S.fx.boing(); etoile(3); await pause(900);
  } else { // le concert
    S.tais(); scene.classList.add('scene-rock'); const R = document.createElement('div'); R.className = 'ronde rock'; R.innerHTML = lettres().map(vetu).join(''); $('.duo').replaceWith(R); $('.pupitre').innerHTML = ''; S.bruitage('guitare', S.fx.riff); $$('svg', R).forEach((x) => { x.onpointerdown = () => { etoile(0); S.fx.tap(); }; }); for (let i = 0; i < 4; i++) { etoile(1); await pause(1200); } S.bruitage('hourra', S.fx.fete); await pause(900); scene.classList.remove('scene-rock');
  }
}

export async function invoque(m) {
  const M = MOTS[m];
  pose(`<div class="nuage"></div><div class="duo">${M.syl.map((q) => bete(q)).join('')}</div><div class="pupitre"></div>`, 'mot'); await dit('Un mot magique ! Lis-le, et quelque chose va tomber du ciel.');
  await liseGlisse(m, 'Emmène-le jusqu’à la pomme, et lis le mot.');
  consigne(null); await fond(m, 230); S.fx.chute(); $('.nuage').innerHTML = OBJET[m]; $('.nuage').classList.add('tombe'); await pause(900); $('.nuage').classList.remove('tombe'); etoile(3); await dit(M.dit); gagne(m); if (E.cours && !E.cours.gags.includes(m)) E.cours.gags.push(m);
  farce($('.nuage'), m); await gag(m);
  // puis on le refait, syllabe par syllabe, à l'oreille
  const leurres = mele((M.syl.every(estSon) ? lettres() : [...syllabes(), ...lettres().filter((x) => estVoyelle(x) && M.syl[0] === 'a')]).filter((x) => !M.syl.includes(x))).slice(0, 2), tuiles = mele([...M.syl, ...leurres]);
  pose(`<div class="petit">${OBJET[m]}</div><div class="cases">${M.syl.map(() => '<i></i>').join('')}</div><div class="cartes">${tuiles.map((x) => `<button data-l="${x}" aria-label="${x}">${ecrit(x).svg}</button>`).join('')}</div>`, 'question');
  const demande = async () => { await dit('Il s’est échappé ! Rappelle-le.'); await sonDe(m); }; consigne(demande); demande(); let k = 0, fautes = 0;
  await att(new Promise((ok) => { $$('.cartes button').forEach((b) => { b.onclick = async () => {
    if (b.disabled || k >= M.syl.length) return; const x = b.dataset.l;
    if (x === M.syl[k]) { b.disabled = true; b.classList.add('pris'); $$('.cases i')[k].innerHTML = ecrit(x).svg; k++; $$('.cartes .aide').forEach((y) => y.classList.remove('aide')); if (k === M.syl.length) ok(); else await sonDe(x); }
    else { fautes++; anime(b, 'non'); S.fx.prout(); await pause(420); await sonDe(x); if (fautes >= 2) $(`.cartes [data-l="${M.syl[k]}"]`)?.classList.add('aide'); }
  }; }); }));
  consigne(null); await sonDe(M.syl[M.syl.length - 1]); note(m, fautes === 0, { entendre: true }); $('.petit').classList.add('la'); S.fx.bien(); etoile(1); await dit(M.dit);
}
export async function lisEtTrouve(n) {
  const L = Object.keys(MOTS).filter(a);
  for (const m of serie(L, fiche, Math.min(n, L.length), jourDe())) {
    pose(`<div class="affiche">${ecrit(m).svg}</div><div class="cartes objets">${mele([m, ...mele(L.filter((x) => x !== m)).slice(0, 3)]).map((x) => `<button data-l="${x}" aria-label="image">${OBJET[x]}</button>`).join('')}</div>`, 'question');
    const demande = () => dit('Lis le mot, puis touche la bonne image.'); consigne(demande); demande(); let fautes = 0, avec = ''; const nb = $$('.cartes button').length;
    await att(new Promise((ok) => { $$('.cartes button').forEach((b) => { b.onclick = async () => { if (b.disabled) return; if (b.dataset.l === m) { $$('.cartes button').forEach((x) => { x.disabled = true; }); b.classList.add('juste'); ok(b); } else { fautes++; avec = avec || b.dataset.l; b.disabled = true; anime(b, 'non'); S.fx.boing(); await pause(350); if (fautes > 1) b.style.opacity = 0; const der = $$('.cartes button:not(:disabled)').length < 2; if (der) $(`.cartes [data-l="${m}"]`)?.classList.add('aide'); await fond(m, der ? 650 : 380); } }; }); }));
    note(m, fautes === 0, { avec, cartes: nb, aide: !!$('.cartes .aide') }); consigne(null); farce($('.juste'), m); await pause(700); await dit(MOTS[m].dit); etoile(1); await pause(500);
  }
}
