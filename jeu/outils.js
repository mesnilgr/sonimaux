// outils.js — ce dont tous les écrans se servent : attendre, parler, dessiner, montrer le geste
import * as Sons from './sons.js';
import { sonsDe } from './graphemes.js';
import { DIRE, PARCOURS, estSon } from './contenu.js';
import { E, a, garde } from './etat.js';
import { coiffe, bonnet, BOUM } from './gags.js';
import { bete, ecrit, COUL, main, ico, DECOR } from './dessins.js';
// un son en panne ne doit jamais arrêter le jeu
const doux = (f) => (...x) => { try { return f(...x); } catch (e) { return undefined; } };
export const S = { ...Sons, reveille: doux(Sons.reveille), coupe: doux(Sons.coupe), fx: Object.fromEntries(Object.entries(Sons.fx).map(([k, f]) => [k, doux(f)])) };
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const scene = $('#scene');
$('#fond').innerHTML = DECOR; $('#bIle').innerHTML = ico('maison'); $('#bRe').innerHTML = ico('oreille');

// le numéro de l'écran : ce qui attendait sur l'écran d'avant ne se réveille jamais
export let gen = 0; export const nouvelEcran = () => ++gen;
let redit = null; export const repete = () => { if (redit) redit(); };
export const hasard = (t) => t[Math.floor(Math.random() * t.length)];
export const mele = (t) => { t = [...t]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
// une attente qui ne revient jamais si l'enfant a quitté l'écran entre-temps
export const att = (p) => { const g = gen; return new Promise((ok, non) => p.then((v) => { if (g === gen) ok(v); }, (e) => { if (g === gen) non(e); })); };
export const pause = (ms) => att(new Promise((r) => setTimeout(r, ms)));
// un son qui échoue ou qui traîne ne doit jamais arrêter le jeu
export const sur1 = (f, max = 6000) => att(Promise.race([Promise.resolve().then(f).catch(panne), new Promise((r) => setTimeout(r, max))]));
export let derniere = ''; export const panne = (e) => { derniere = String((e && e.message) || e).slice(0, 160); };
addEventListener('error', (e) => panne(e.message)); addEventListener('unhandledrejection', (e) => panne(e.reason));
export const dit = (t) => { $('#dit').textContent = t; return sur1(() => S.parle(t), 9000); };
export const ecritSeul = (t) => { $('#dit').textContent = t; };
export const pose = (html, cl) => { calmeDepuis = Date.now(); scene.className = cl; scene.innerHTML = html; };
export const consigne = (f) => { redit = f; $('#bRe').hidden = !f; };
// sans voix sur l'appareil, les syllabes et les mots sont chantés en sons fondus : jamais de silence
export const fond = (q, ms) => sur1(() => S.fond(sonsDe(q), ms));
export const sonDe = (q) => estSon(q) ? sur1(() => S.cri(q, 950)) : sur1(async () => { if (S.muet() || !await S.parle(DIRE[q] || q)) await S.fond(sonsDe(q), 260); });
export function etoile(n = 1) { E.etoiles += n; garde(); if (calme()) return; const b = $('#etoiles'); for (let i = 0; i < 7 + n * 4; i++) { const s = document.createElement('i'); s.style.cssText = `left:${50 + (Math.random() - .5) * 60}%;--x:${(Math.random() - .5) * 260}px;--r:${Math.random() * 720}deg;background:${hasard(Object.values(COUL))};animation-delay:${Math.random() * .25}s`; b.append(s); setTimeout(() => s.remove(), 1900); } }
const VIF = ['secoue', 'toupie', 'tremble', 'fumee', 'riffe'];
export function anime(el, cl, ms = 700) { if (!el) return; if (VIF.includes(cl) && calme()) cl = 'bat'; el.classList.remove(cl); void el.getBoundingClientRect(); el.classList.add(cl); setTimeout(() => el.classList.remove(cl), ms); }
export const BRAVO = ['Bravo !', 'Oui !', 'Super !', 'Bien écouté !', 'Incroyable !', 'Waouh, quelle oreille !'];
export const vetu = (l) => coiffe(bete(l), l, E.chap ? E.tete[l] ?? -1 : -1); // la créature avec son chapeau
// le bonnet de nuit de ceux qui dorment
export const auLit = (l) => bonnet(bete(l), l);
/** Le mode calme : ni secousse, ni confettis, ni bruit fort. Sans réglage, il suit la préférence de l'appareil. */
export const calme = () => E.regl.calme ?? matchMedia('(prefers-reduced-motion:reduce)').matches;
/** À rappeler quand un réglage ou le profil change. */
export function regle() { Object.assign(S.volumes, { musique: E.regl.musique, voix: E.regl.voix, bruits: E.regl.bruits * (calme() ? .4 : 1) }); document.body.classList.toggle('calme', calme()); }
/** Une lettre sur une carte ; sa capitale à côté, si le parent l'a demandé et qu'elle est apprise. */
export const carte = (x) => ecrit(E.regl.capitales && x.length === 1 && a(x) ? `${x} ${x.toUpperCase()}` : x).svg;
export const zik = (oui) => { try { S.musique(oui && E.regl.musique > 0); } catch (e) { panne(e); } };
export const boumFx = () => S.bruitage('boum', S.fx.boing);
export function boum(ou) { const d = document.createElement('div'); d.className = 'boumw'; d.innerHTML = BOUM; const r = ou && ou.getBoundingClientRect(); d.style.left = r ? r.left + r.width / 2 + 'px' : '50%'; d.style.top = r ? r.top + r.height / 2 + 'px' : '45%'; document.body.append(d); setTimeout(() => d.remove(), 700); anime(scene, 'secoue', 500); boumFx(); }
/** Il faut taper n fois ; si personne ne tape, ça avance tout seul. */
export const tape = (el, n, coup) => att(new Promise((ok) => { let k = 0, t = 0; const toc = () => { if (k >= n) return; k++; coup(k); clearTimeout(t); if (k >= n) setTimeout(ok, 260); else t = setTimeout(toc, 3800); }; el.onpointerdown = (e) => { e.preventDefault(); toc(); }; t = setTimeout(toc, 5200); }));
export function points() { const fin = PARCOURS.map((p, i) => p[0] === 'etape' ? i : -1).filter((i) => i >= 0); $('#etapes').innerHTML = fin.map((f, i) => { const d = i ? fin[i - 1] + 1 : 0; return `<i><b style="width:${Math.max(0, Math.min(1, (E.pas - d) / (f - d + 1))) * 100}%"></b></i>`; }).join(''); }

/* ---------- la main qui montre : au bout de quelques secondes sans rien faire, elle tape là où il faut toucher ---------- */
const guide = document.createElement('div'); guide.id = 'guide'; guide.innerHTML = main; guide.hidden = true; document.body.append(guide);
let calmeDepuis = Date.now(), tour = 0;
const cible = () => { const c = scene.className, vis = (t) => t.length ? t[tour % t.length] : null;
  if (c === 'ile') return $('#go'); if (c === 'fete' || c === 'dodo') return $('#suite') || $('#ret');
  if (c === 'chasse') return vis($$('.buissons button:not(.vu)')); if (c === 'bulles') return $('.guide');
  if (c === 'question') return vis([$('#hp'), ...$$('.cartes button:not(:disabled)')].filter(Boolean)); if (c === 'coffrew') return $('#tresor'); if (c === 'fusion' && $('.nait .oeuf')) return $('.eclosion'); if (c === 'zinzins') return vis($$('.portes button:not(:disabled)')); if (c === 'phrase') return vis($$('.choix .place:not(:disabled),.scenes button:not(:disabled)')); if (c === 'labo') return vis($$('.cartes button')); return null; };
addEventListener('pointerdown', () => { calmeDepuis = Date.now(); guide.hidden = true; }, true);
setInterval(() => { const el = !$('#parents').open && Date.now() - calmeDepuis > 5000 ? cible() : null; if (!el) { guide.hidden = true; return; } tour++; const r = el.getBoundingClientRect(); guide.style.left = r.left + r.width * .5 + 'px'; guide.style.top = r.top + r.height * .55 + 'px'; guide.hidden = false; }, 1500);
