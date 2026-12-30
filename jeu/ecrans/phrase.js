// phrase.js — « Il lit, ça arrive » : l'enfant lit une phrase, montre ce qu'elle dit, et la scène se joue exactement comme écrite
import { S, $, $$, scene, hasard, mele, att, pause, sur1, dit, pose, consigne, fond, etoile, anime } from '../outils.js';
import { motsDe } from '../graphemes.js';
import { PHRASES, PRENOMS } from '../contenu.js';
import { a, gagne, note, fiche } from '../etat.js';
import { ecrit } from '../dessins.js';
import { PERSOS, VERBES, acteur, theatre, propre, presente } from '../scenes.js';
import { liseGlisse } from './fusion.js';

/** La rencontre avec Malo, Milo et Lola. */
export async function troupe() {
  for (const p of PRENOMS) { pose('<div class="portrait"><div class="vedette"></div><div class="carte"></div></div>', 'montre'); consigne(() => dit(PERSOS[p].voici)); await presente(p, ecrit); gagne(PERSOS[p].nom); await pause(400); }
  consigne(null);
}
/** Une phrase au choix du jeu : d'abord les jamais lues, puis les plus fragiles. */
export const phraseAuChoix = (verbe) => { const poids = (p) => { const f = fiche(p.texte); return (f ? f.ok - f.rate * 2 : -9) + Math.random(); }; return PHRASES.filter((p) => !verbe || p.verbe === verbe).sort((x, y) => poids(x) - poids(y))[0]; };

export async function phrase(p) {
  const mots = motsDe(p.texte), agit = VERBES[p.verbe]; let fautes = 0;
  pose(`${theatre()}<div class="pupitre"></div><div class="cartes scenes"></div>`, 'phrase');
  const el = (x) => $(`.theatre .acteur[data-p="${x}"]`), T = $('.theatre');
  $$('.place', T).forEach((b) => { b.onclick = () => { S.reveille(); anime(b.firstElementChild, hasard(['saute', 'gelee']), 800); }; }); // avant la question, on peut les chatouiller
  // 1. lire, un doigt sous les mots. La voix ne lit jamais la phrase à sa place.
  await liseGlisse(p.texte, 'Une phrase magique ! Lis-la, et elle arrive pour de vrai.');
  // la phrase reste là : chaque mot touché se rechante, son par son
  $('.pupitre').innerHTML = `<div class="relis">${mots.map((m) => `<button data-mot="${m}" aria-label="${m}">${ecrit(m).svg}</button>`).join('')}</div>`;
  $$('.relis button').forEach((b) => { b.onclick = () => { anime(b, 'bat', 600); fond(b.dataset.mot, 330); }; });
  const relit = async (m) => { const b = $(`.relis [data-mot="${m}"]`); anime(b, 'bat', 1200); await fond(m, 420); };
  /** Attend la bonne réponse. rate(x) joue l'erreur ; dès la deuxième, la bonne réponse brille. */
  const attend = (boutons, juste, rate) => { let occupe = false, n = 0; return att(new Promise((ok) => { boutons.forEach((b) => { b.onclick = async () => {
    if (occupe || b.disabled) return; occupe = true;
    if (b.dataset.r === juste) return ok(b);
    fautes++; n++; b.disabled = true; await rate(b); if (n >= 2 || boutons.filter((x) => !x.disabled).length === 1) boutons.find((x) => x.dataset.r === juste).classList.add('aide'); occupe = false;
  }; }); })); };
  // 2. qui ?
  const places = $$('.place', T); places.forEach((b) => { b.dataset.r = b.dataset.p; }); T.classList.add('choix');
  const qui = () => dit('Qui fait ça ? Touche-le !'); consigne(qui); qui();
  const bon = await attend(places, p.qui, async (b) => { const x = b.firstElementChild; anime(x, 'non'); await sur1(() => S.parle(PERSOS[b.dataset.p].hein), 3000); await relit(mots[0]); });
  T.classList.remove('choix'); places.forEach((b) => { b.disabled = false; b.classList.remove('aide'); b.onclick = null; }); S.fx.bien(); anime(bon.firstElementChild, 'saute');
  // 3. et quoi ? Il faut avoir lu la fin : les trois images parlent toutes du même personnage qui agit
  const autres = PRENOMS.filter((x) => x !== p.qui), juste = p.verbe + ':' + (p.quoi || p.qui);
  $('.cartes').innerHTML = mele([['mal', p.qui], ...autres.map((x) => ['salir', x])]).map(([v, x]) => `<button data-r="${v}:${x}" aria-label="image">${acteur(x, v === 'mal' ? 'mal' : 'sale')}</button>`).join('');
  const quoi = () => dit('Et qu’est-ce qui arrive ?'); consigne(quoi); quoi();
  const carte = await attend($$('.cartes button'), juste, async (b) => { // ce qu'il a choisi arrive, en petit et en vite, puis tout s'efface
    const [v, x] = b.dataset.r.split(':'); await VERBES[v](el(p.qui), el(x), true); await sur1(() => S.parle(PERSOS[p.qui].hein), 3000); $$('.acteur', T).forEach(propre); await dit('Écoute bien, et regarde encore.'); for (const m of mots.slice(1)) await relit(m); });
  consigne(null); carte.classList.add('juste'); S.fx.bien(); await pause(500); $('.cartes').innerHTML = ''; scene.classList.add('joue');
  // 4. et ça arrive pour de vrai
  await agit(el(p.qui), p.quoi ? el(p.quoi) : null, false); await dit(p.texte); etoile(3); S.bruitage('hourra', S.fx.fete);
  note(p.texte, fautes === 0, { cartes: 3 }); if (!a(p.texte)) gagne(p.texte); await pause(900);
}
