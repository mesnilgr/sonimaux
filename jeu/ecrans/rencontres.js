// rencontres.js — sur l'île, ce qu'on a lu se rencontre : le lama trouve le salami, Malo teste le sol…
import { S, $, $$, scene, pause, sur1, anime, boum, etoile } from '../outils.js';
import { PERSOS, VERBES } from '../scenes.js';
const va = (A, B, part = .75) => { const a = A.getBoundingClientRect(), b = B.getBoundingClientRect(); A.classList.add('va'); A.style.transform = `translate(${(b.left - a.left) * part}px,${b.top - a.top}px)`; return pause(600); };
const revient = (A) => { A.style.transform = ''; setTimeout(() => A.classList.remove('va'), 600); return pause(600); };
const parle = (t) => sur1(() => S.parle(t), 3500);
const DUOS = [
  ['lama', 'salami', async (L, X) => { await va(L, X); S.bruitage('croque', S.fx.tap); anime(L, 'gelee', 800); X.classList.add('mord'); await pause(900); L.classList.add('gonfle'); await pause(900); S.bruitage('rot', S.fx.prout); L.classList.remove('gonfle'); X.classList.remove('mord'); anime(X, 'saute'); }],
  ['ami', 'malo', async (A, M) => { await va(A, M); A.classList.add('gonfle'); S.fx.fete(); anime(M, 'calin', 1800); await parle(PERSOS.malo.rit); A.classList.remove('gonfle'); etoile(1); }],
  ['solo', 'lola', async (C, L) => { S.bruitage('guitare', S.fx.riff); anime(C, 'riffe', 1600); anime(L, 'riffe', 1600); $$('.plage button', scene).forEach((x, i) => setTimeout(() => anime(x, 'saute'), i * 120)); await pause(1700); await parle(PERSOS.lola.salut); }],
  ['salami', 'milo', async (X, M) => { await va(X, M, 1); anime(X, 'toupie', 800); anime(M, 'toupie', 800); S.fx.boing(); await parle(PERSOS.milo.rit); }],
  ['sol', 'malo', async (X, M) => { await va(M, X, 1); M.classList.add('gonfle'); await pause(400); M.classList.remove('gonfle'); await pause(250); boum(X); $$('.plage button,.nid button', scene).forEach((x) => anime(x, 'saute')); await VERBES.mal($('.acteur', M), null, true); await parle(PERSOS.malo.aie); }],
];
let occupe = false; const derniers = [];
/** Lance une rencontre avec un voisin présent. Faux s'il n'y a personne, ou une fois sur deux : le toucher simple garde son numéro. */
export function rencontre(b) {
  const q = b.dataset.m || b.dataset.p; if (occupe) return true;
  const el = (x) => $(`[data-m="${x}"],[data-p="${x}"]`, scene), D = DUOS.filter((d) => d.slice(0, 2).includes(q) && el(d[0]) && el(d[1])); if (!D.length || derniers[0] === q) { derniers.length = 0; return false; }
  derniers[0] = q; const [x, y, joue] = D[Math.floor(Math.random() * D.length)], A = el(x), B = el(y); occupe = true; const fin = () => { occupe = false; };
  setTimeout(fin, 9000); // si l'enfant quitte l'île au milieu, on ne reste jamais occupé
  joue(A, B).then(async () => { [A, B].forEach((e) => { e.classList.remove('gonfle'); if (e.style.transform) revient(e); }); await pause(700); fin(); }).catch(fin); return true;
}
