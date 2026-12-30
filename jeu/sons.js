// sons.js — les cris des Sonimaux : des sons PURS qu'on peut tenir (« mmm », jamais « meuh ») et fondre l'un dans l'autre.
// Deux sources : la voix enregistrée par un parent si elle existe, sinon une petite voix fabriquée ici (synthèse par formants).
const F = { // fréquences et forces des quatre résonances, puis force de la voix, force du souffle
  a: { f: [820, 1350, 2800, 3700], g: [1, .7, .28, .12], v: .9, n: 0 },
  i: { f: [310, 2500, 3250, 4000], g: [1, .55, .42, .2], v: .8, n: 0 },
  o: { f: [430, 830, 2700, 3500], g: [.75, .55, .06, .03], v: .7, n: 0 },
  l: { f: [370, 1300, 2800, 3700], g: [.8, .22, .14, .05], v: .7, n: 0 },
  m: { f: [270, 1050, 2300, 3300], g: [.95, .07, .04, .01], v: .75, n: 0 },
  s: { f: [370, 1500, 2800, 3700], g: [.3, .1, .05, .02], v: 0, n: .15 },
};
import { DIT, VITESSE } from './banque.js';
import { TOUT as LETTRES } from './contenu.js';
const timbre = (l) => F[l] || F.o; // un son sans timbre fabriqué ne fait jamais d'erreur
// nouvelles prises de a, l et m, à l'essai avec ?sons=1, 2 ou 3 en attendant le choix du parent
const VOIX = Math.min(3, Math.floor(+new URLSearchParams(location.search).get('sons')) || 0), NEUFS = ['a', 'l', 'm'];
let ctx = null, out = null, bruit = null, tts = null;
/** Le son pur du jeu pour une lettre : utilisé tant qu'un parent n'a pas enregistré le sien. */
async function pur(l) { const b = VOIX && NEUFS.includes(l) && await clip(`pur-v${VOIX}-${l}`) || await clip('pur-' + l); if (b && !brut[l]) enreg[l] = b; } // déjà en boucle exacte
/** Trois volumes séparés, réglés par le parent. */
export const volumes = { musique: .3, voix: 1, bruits: .8 };
export const enreg = {};           // lettre -> AudioBuffer (voix du parent)
const brut = {};                   // lettre -> { rate, data } lus avant que le son soit permis

/* iPhone et iPad : en mode silencieux, les sons d'une page sont coupés, sauf si elle se déclare comme un lecteur (Safari 17 et plus)
   ou si un lecteur audio tourne, même vide (avant). Le micro demande une autre déclaration, le temps d'enregistrer. */
const session = (type) => { try { if (navigator.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type; } catch (e) { /* rien */ } };
const VIEUX = !navigator.audioSession && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
let vide = null;
function lecteurVide() {
  if (!VIEUX) return;
  if (!vide) { const n = 4000, v = new DataView(new ArrayBuffer(44 + n)), t = (i, x) => [...x].forEach((c, k) => v.setUint8(i + k, c.charCodeAt(0))); t(0, 'RIFF'); v.setUint32(4, 36 + n, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); t(36, 'data'); v.setUint32(40, n, true); for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
    vide = new Audio(URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }))); vide.loop = true; vide.setAttribute('x-webkit-airplay', 'deny'); document.addEventListener('visibilitychange', () => { if (document.hidden) vide.pause(); }); }
  if (vide.paused) { const p = vide.play(); if (p) p.catch(() => {}); }
}
let micro = false;
export function reveille() {
  if (!micro) session('playback');
  lecteurVide();
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); out = ctx.createGain(); out.gain.value = .8;
    const c = ctx.createDynamicsCompressor(); out.connect(c); c.connect(ctx.destination);
    bruit = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const l in brut) enreg[l] = tampon(brut[l]);
    LETTRES.forEach(pur);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
(async () => { try { if (window.claude && window.claude.use) tts = await window.claude.use('tts'); } catch (e) { tts = null; } })();

const doux = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
let enCours = null;
/** Un cri tenu. mix(a, b, t) glisse du son a (t = 0) au son b (t = 1) ; fin() l'arrête. */
export function chante(l, fort = 1) {
  coupe(); if (!ctx) return { mix() {}, fin() {} };
  const t0 = ctx.currentTime, G = ctx.createGain(); G.gain.setValueAtTime(0, t0); G.gain.linearRampToValueAtTime(fort * volumes.voix, t0 + .05); G.connect(out);
  const vivants = [], S = {}, bandes = [];
  let gv = null, gn = null;
  const synth = () => { // montée seulement si on en a besoin
    if (gv) return;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), vib = ctx.createOscillator(), gvib = ctx.createGain();
    o.type = o2.type = 'sawtooth'; o.frequency.value = 215; o2.frequency.value = 216.5; vib.frequency.value = 5; gvib.gain.value = 3;
    vib.connect(gvib); gvib.connect(o.frequency); gvib.connect(o2.frequency);
    gv = ctx.createGain(); gv.gain.value = 0; o.connect(gv); o2.connect(gv);
    for (let i = 0; i < 4; i++) { const b = ctx.createBiquadFilter(), g = ctx.createGain(); b.type = 'bandpass'; b.Q.value = [5, 9, 12, 12][i]; g.gain.value = 0; gv.connect(b); b.connect(g); g.connect(G); bandes.push([b, g]); }
    const n = ctx.createBufferSource(), h = ctx.createBiquadFilter(), p = ctx.createBiquadFilter(); n.buffer = bruit; n.loop = true; h.type = 'highpass'; h.frequency.value = 5200; p.type = 'peaking'; p.frequency.value = 7200; p.gain.value = 9;
    gn = ctx.createGain(); gn.gain.value = 0; n.connect(h); h.connect(p); p.connect(gn); gn.connect(G);
    for (const x of [o, o2, vib, n]) { x.start(); vivants.push(x); }
  };
  const piste = (k) => { if (S[k]) return S[k]; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = enreg[k]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(G); s.start(); vivants.push(s); return (S[k] = g); };
  const va = (p, v) => p.setTargetAtTime(v, ctx.currentTime, .018);
  const moi = {
    mix(a, b, t) {
      const w = doux(t), poids = a === b ? { [a]: 1 } : { [a]: 1 - w, [b]: w };
      for (const k in S) if (!(k in poids)) va(S[k].gain, 0);
      let ps = 0; for (const k in poids) { if (enreg[k]) va(piste(k).gain, poids[k]); else ps += poids[k]; }
      if (ps > 0) synth();
      if (gv) {
        const A = timbre(enreg[a] ? b : a), B = timbre(enreg[b] ? a : b), u = enreg[a] || enreg[b] ? 0 : (a === b ? 0 : w), m = (x, y) => x + (y - x) * u;
        bandes.forEach(([f, g], i) => { va(f.frequency, m(A.f[i], B.f[i])); va(g.gain, m(A.g[i], B.g[i]) * 1.5); });
        va(gv.gain, m(A.v, B.v) * ps * .5); va(gn.gain, m(A.n, B.n) * ps);
      }
    },
    fin(d = .09) { if (enCours === moi) enCours = null; const t = ctx.currentTime; G.gain.cancelScheduledValues(t); G.gain.setTargetAtTime(0, t, d / 3); setTimeout(() => { vivants.forEach((x) => { try { x.stop(); } catch (e) { /* déjà fini */ } }); G.disconnect(); }, d * 1000 + 150); },
  };
  enCours = moi; moi.mix(l, l, 0); return moi;
}
export function coupe() { if (enCours) enCours.fin(.05); tais(); }

const attends = (ms) => new Promise((r) => setTimeout(r, ms));
/** Le cri d'une lettre, tenu un moment. */
export async function cri(l, ms = 900, fort = 1) {
  const b = VOIX && NEUFS.includes(l) && !brut[l] && await Promise.race([clip(`cri-v${VOIX}-${l}`), attends(1200)]);
  if (b) { // la prise entière, avec son début et sa fin naturels
    coupe(); const { s, g } = lance(b, { vol: fort * volumes.voix }); let stop; const arret = new Promise((r) => { stop = r; });
    const moi = { mix() {}, fin(d = .09) { if (enCours === moi) enCours = null; g.gain.setTargetAtTime(0, ctx.currentTime, d / 3); setTimeout(() => { try { s.stop(); } catch (e) { /* déjà fini */ } }, d * 1000 + 150); stop(); } };
    enCours = moi; await Promise.race([attends(b.duration * 1000), arret]); if (enCours === moi) enCours = null; await attends(60); return;
  }
  const v = chante(l, fort); await attends(ms); v.fin(); await attends(120); }
/** Plusieurs sons fondus : « sa », « lama ». */
export async function fond(lettres, ms = 330) {
  const v = chante(lettres[0]); await attends(ms);
  for (let i = 1; i < lettres.length; i++) { for (let k = 1; k <= 8; k++) { v.mix(lettres[i - 1], lettres[i], k / 8); await attends(12); } await attends(ms * (i === lettres.length - 1 ? 1.3 : .75)); }
  v.fin(); await attends(120);
}

/* ---------- la voix qui raconte (jamais pour un son isolé) ---------- */
let voix = null, numero = 0;
// sans son au bout d'un court instant, on considère que l'appareil n'a pas de voix. Rend vrai si on a vraiment parlé.
let ratesTts = 0, ratesNav = 0;
export const muet = () => !tts && (ratesNav >= 2 || !window.speechSynthesis || !window.SpeechSynthesisUtterance);
const lecture = (txt) => 500 + txt.length * 45; // le temps de voir l'écran, quand rien ne parle
const navigateur = (txt) => new Promise((r) => {
  const sy = window.speechSynthesis; let commence = false;
  if (muet()) { setTimeout(() => r(false), lecture(txt)); return; }
  const fini = (ok) => { clearTimeout(t1); clearTimeout(t2); if (ok) ratesNav = 0; else ratesNav++; r(ok); };
  const t1 = setTimeout(() => { if (!commence) fini(false); }, 1500), t2 = setTimeout(() => fini(commence), 1500 + txt.length * 110);
  try {
    if (!voix) { const vs = sy.getVoices().filter((v) => /^fr/i.test(v.lang)); voix = vs.find((v) => /am[ée]lie|audrey|marie|virginie|google/i.test(v.name)) || vs[0] || null; }
    sy.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'fr-FR'; if (voix) u.voice = voix; u.rate = .92; u.pitch = 1.1; u.volume = Math.min(1, volumes.voix); u.onstart = () => { commence = true; }; u.onend = () => fini(true); u.onerror = () => { if (!commence) fini(false); }; window.__u = u; sy.speak(u);
  } catch (e) { fini(false); }
});
/* ---------- les voix enregistrées et les bruitages ---------- */
const clips = {}; let parleur = null;
export function clip(id) { // renvoie le son prêt à jouer, ou rien s'il manque
  if (!ctx) return Promise.resolve(null);
  return clips[id] || (clips[id] = (async () => { const x = await lis(id); if (!x) delete clips[id]; return x; })()); // un raté se retente la fois suivante
}
async function lis(id) {
   try { const r = await fetch(new URL('son/' + id + (id.startsWith('pur-') ? '.wav' : '.mp3'), import.meta.url)); if (!r.ok) return null; const o = await r.arrayBuffer(); return await new Promise((ok, non) => { const p = ctx.decodeAudioData(o, ok, non); if (p && p.catch) p.catch(non); }); } catch (e) { return null; }
}
function lance(b, { vol = 1, vite = 1, boucle = false } = {}) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = boucle; if (boucle && b.duration > 24.04) { s.loopStart = .03; s.loopEnd = 24.03; } // la musique : douze mesures tout rond
   s.playbackRate.value = vite; g.gain.value = vol; s.connect(g); g.connect(out); s.start(); return { s, g }; }
export const prechauffe = (ids) => ids.forEach((id) => { clip(id); });
/** Un bruitage ; `sinon` est joué si le fichier manque. */
export async function bruitage(id, sinon, o = {}) { const b = await clip(id); if (b) lance(b, { vol: volumes.bruits, ...o }); else if (sinon) sinon(); }
let zik = null, veut = false;
export async function musique(oui) {
  veut = oui; if (!oui) { if (zik) { const z = zik; zik = null; z.g.gain.setTargetAtTime(0, ctx.currentTime, .15); setTimeout(() => { try { z.s.stop(); } catch (e) { /* rien */ } }, 900); } return; }
  if (zik || !ctx) return; const b = await clip('musique'); if (b && veut && !zik) zik = lance(b, { vol: volumes.musique * .73, boucle: true });
}
export async function parle(txt) {
  if (window.__dit) window.__dit.push(txt); // pour les essais automatiques
  const n = ++numero; if (enCours) enCours.fin(.05); if (parleur) { try { parleur.stop(); } catch (e) { /* rien */ } parleur = null; }
  const id = DIT[txt], b = id && await Promise.race([clip(id), attends(1800).then(() => null)]); if (n !== numero) return true;
  if (b) {
    const vite = VITESSE[id.slice(0, 3)] || VITESSE[id[0]] || 1, { s } = lance(b, { vol: 1.1 * volumes.voix, vite }); parleur = s; if (zik) zik.g.gain.setTargetAtTime(volumes.musique * .23, ctx.currentTime, .05);
    await Promise.race([new Promise((r) => { s.onended = r; }), attends(b.duration / vite * 1000 + 300)]); if (parleur === s) parleur = null; if (zik) zik.g.gain.setTargetAtTime(volumes.musique * .73, ctx.currentTime, .3); return true;
  }
  if (tts) {
    try {
      const ok = await Promise.race([Promise.resolve(tts.speak(txt, { language: 'fr', rate: .95 })).then(() => true), attends(2500 + txt.length * 90).then(() => false)]);
      if (n !== numero) return true; if (ok) { ratesTts = 0; return true; }
    } catch (e) { if (n !== numero) return true; if (e && e.code === 'not_granted') ratesTts = 9; }
    if (++ratesTts >= 2) { try { tts.stop(); } catch (e) { /* rien */ } tts = null; } // elle ne répond pas : on passe à la voix de l'appareil
  }
  return navigateur(txt);
}
export function tais() { numero++; if (parleur) { try { parleur.stop(); } catch (e) { /* rien */ } parleur = null; } try { if (tts) tts.stop(); } catch (e) { /* rien */ } try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* rien */ } }

/* ---------- bruitages ---------- */
function note(f, d, t = 0, { type = 'triangle', vol = .2, vers = null } = {}) { if (!ctx) return; const a = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, a); if (vers) o.frequency.exponentialRampToValueAtTime(vers, a + d); g.gain.setValueAtTime(.0001, a); g.gain.linearRampToValueAtTime(Math.max(.0002, vol * volumes.bruits * 1.25), a + .01); g.gain.exponentialRampToValueAtTime(.0001, a + d); o.connect(g); g.connect(out); o.start(a); o.stop(a + d + .05); }
export const fx = {
  tap: () => note(520, .08, 0, { vol: .12 }),
  bien: () => [659, 784, 1047].forEach((f, i) => note(f, .22, i * .08)),
  boing: () => { note(240, .3, 0, { type: 'sine', vol: .3, vers: 90 }); note(130, .22, .16, { type: 'sine', vol: .25, vers: 260 }); },
  prout: () => { for (let i = 0; i < 7; i++) note(95 - i * 5, .07, i * .055, { type: 'square', vol: .1 }); },
  chute: () => { note(1200, .7, 0, { type: 'sine', vol: .14, vers: 160 }); note(80, .3, .7, { type: 'sine', vol: .5, vers: 40 }); },
  eclot: () => { [0, .1, .22].forEach((t) => note(1500, .04, t, { type: 'square', vol: .07 })); [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, .25, .34 + i * .07)); },
  fete: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => note(f, .3, i * .12, { type: 'square', vol: .08 })),
  crache: () => { note(700, .12, 0, { type: 'sawtooth', vol: .1, vers: 200 }); note(1800, .1, .12, { vol: .12, vers: 500 }); },
  riff: () => [330, 392, 440, 330, 392, 466, 440, 330, 392, 440, 392, 330].forEach((f, i) => note(f, .24, i * .15, { type: 'sawtooth', vol: .09 })),
};

/* ---------- la voix du parent : enregistrer, nettoyer, garder dans ce navigateur ---------- */
const base = () => new Promise((ok, non) => { const r = indexedDB.open('sonimaux', 1); r.onupgradeneeded = () => r.result.createObjectStore('sons'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
async function range(mode, f) { const db = await base(); return new Promise((ok, non) => { const t = db.transaction('sons', mode), q = f(t.objectStore('sons')); t.oncomplete = () => { db.close(); ok(q && q.result); }; t.onerror = () => non(t.error); }); }
function tampon({ rate, data }) { const b = ctx.createBuffer(1, data.length, rate); b.getChannelData(0).set(data); return b; }
export async function charge() { try { for (const l of LETTRES) { const x = await range('readonly', (s) => s.get(l)); if (x) { brut[l] = x; if (ctx) enreg[l] = tampon(x); } } } catch (e) { /* stockage indisponible : voix fabriquée */ } }
export const aVoix = (l) => !!brut[l];
async function oublieIci(l) { delete brut[l]; delete enreg[l]; pur(l); try { await range('readwrite', (s) => s.delete(l)); } catch (e) { /* rien */ } }
/** Les voix du parent, en texte, pour la sauvegarde. */
export function voixEnTexte() { const o = {}; for (const l in brut) { const { rate, data, quand } = brut[l], v = new DataView(new ArrayBuffer(data.length * 2)); data.forEach((x, i) => v.setInt16(i * 2, Math.max(-1, Math.min(1, x)) * 32767, true)); const u = new Uint8Array(v.buffer); let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); o[l] = { hz: rate, quand: quand || 1, son: btoa(t) }; } return o; }
/** Lit les voix d'une sauvegarde. Lève une erreur avant de toucher à quoi que ce soit. */
export const lisVoix = (o) => Object.entries(o).filter(([l]) => LETTRES.includes(l)).map(([l, x]) => { if (!x || typeof x.son !== 'string' || !(x.hz >= 8000 && x.hz <= 192000)) throw new Error('voix'); const s = enSon(x.son, x.hz); if (s.data.length < 1000 || s.data.length > x.hz * 6) throw new Error('voix'); return [l, { ...s, quand: +x.quand || 1 }]; });
export async function remetVoix(V) { for (const l of LETTRES) { const x = V.find((v) => v[0] === l); if (x) await gardeSon(l, x[1]); else if (brut[l]) await oublieIci(l); } }
export async function oublie(l) { await oublieIci(l); if (nuage) try { await nuage.doc(l).delete(); } catch (e) { /* hors ligne */ } }
async function gardeSon(l, x) { brut[l] = x; if (ctx) enreg[l] = tampon(x); try { await range('readwrite', (s) => s.put(x, l)); } catch (e) { /* gardé jusqu'à la fermeture */ } }

/* Les sons suivent le compte : enregistrés dans un navigateur, on les retrouve dans l'application Claude, qui n'a pas de micro.
   Une fiche privée par lettre (data/users/<id>/<lettre>). Sans compte ou hors ligne, tout reste sur l'appareil. */
let nuage = null, surSons = null;
export const suitCompte = () => !!nuage;
export const quandSons = (f) => { surSons = f; };
const HZ = 22050;
function enTexte({ rate, data }) {
  const n = Math.min(Math.floor(data.length * HZ / rate), HZ * 3), o = new Uint8Array(n * 2), v = new DataView(o.buffer), p = rate / HZ;
  for (let i = 0; i < n; i++) { const a = Math.floor(i * p), b = Math.max(a + 1, Math.floor((i + 1) * p)); let m = 0; for (let k = a; k < b; k++) m += data[k] || 0; v.setInt16(i * 2, Math.max(-1, Math.min(1, m / (b - a))) * 32767, true); }
  let t = ''; for (let i = 0; i < o.length; i += 8192) t += String.fromCharCode(...o.subarray(i, i + 8192)); return btoa(t);
}
function enSon(t, rate) { const b = atob(t), v = new DataView(Uint8Array.from(b, (c) => c.charCodeAt(0)).buffer), d = new Float32Array(v.byteLength >> 1); for (let i = 0; i < d.length; i++) d[i] = v.getInt16(i * 2, true) / 32767; return { rate, data: d }; }
/** Envoie un son au compte. Vrai s'il y est. */
async function envoie(l) { const x = brut[l]; if (!nuage || !x) return false; try { await nuage.doc(l).set({ son: enTexte(x), hz: HZ, quand: x.quand || 1 }); if (brut[l] === x) await gardeSon(l, { ...x, su: true }); return true; } catch (e) { return false; } }
export async function relie() {
  try {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); const id = db && user && await user.id(); if (!id) return;
    nuage = db.collection('data/users/' + id);
    nuage.onSnapshot(async (snap) => {
      if (snap.metadata && (snap.metadata.fromCache || snap.metadata.hasPendingWrites)) return;
      const la = {}; snap.docs.forEach((d) => { la[d.id] = d.data(); }); let change = false;
      for (const l of LETTRES) {
        const c = la[l], x = brut[l];
        try {
          if (c && typeof c.son === 'string' && (!x || (c.quand || 1) > (x.quand || 0))) { await gardeSon(l, { ...enSon(c.son, +c.hz || HZ), quand: c.quand || 1, su: true }); change = true; }
          else if (!c && x && x.su) { await oublieIci(l); change = true; }
          else if (!c && x) await envoie(l);
        } catch (e) { /* fiche illisible : on garde la voix d'ici */ }
      }
      if (change && surSons) surSons();
    }, () => { nuage = null; });
  } catch (e) { nuage = null; }
}

/** Garde le cœur du son, sans l'attaque ni la fin, et le referme en boucle sans clic. */
export function nettoie(x, rate) {
  const pas = Math.round(rate * .02), N = Math.floor(x.length / pas), e = new Float32Array(N); let max = 0;
  for (let i = 0; i < N; i++) { let s = 0; for (let k = 0; k < pas; k++) { const v = x[i * pas + k]; s += v * v; } e[i] = Math.sqrt(s / pas); if (e[i] > max) max = e[i]; }
  if (max < .004) return null; // rien entendu
  let best = [0, 0], d = -1; const net = e.slice(); for (let i = 2; i < N - 4; i++) if (e[i] <= max * .3) { const av = Math.max(e[i - 1], e[i - 2]), ap = Math.max(e[i + 1], e[i + 2], e[i + 3], e[i + 4]); if (Math.min(av, ap) > max * .3) net[i] = max; } for (let i = 0; i <= N; i++) { const fort = i < N && net[i] > max * .3; if (fort && d < 0) d = i; if (!fort && d >= 0) { if (i - d > best[1] - best[0]) best = [d, i]; d = -1; } }
  const long = (best[1] - best[0]) * pas; if (long < rate * .45) return null; // trop court pour être tenu
  const a = best[0] * pas + Math.round(long * .2), y = x.slice(a, a + Math.min(Math.round(long * .65), rate * 3)), c = Math.round(Math.min(rate * .08, y.length * .25)), z = y.slice(0, y.length - c);
  for (let i = 0; i < c; i++) { const u = i / c; z[i] = y[i] * Math.sqrt(u) + y[y.length - c + i] * Math.sqrt(1 - u); }
  let s = 0; for (const v of z) s += v * v; const k = .16 / Math.sqrt(s / z.length); for (let i = 0; i < z.length; i++) z[i] = Math.max(-.98, Math.min(.98, z[i] * k));
  return z;
}
export async function importe(l, octets) {
  reveille(); const b = await new Promise((ok, non) => { const p = ctx.decodeAudioData(octets, ok, non); if (p && p.catch) p.catch(non); });
  const z = nettoie(b.getChannelData(0), b.sampleRate); if (!z) return false;
  await gardeSon(l, { rate: b.sampleRate, data: z, quand: Date.now() }); await Promise.race([envoie(l), attends(6000)]); return true;
}
/** Enregistre deux secondes et demie. Rejette si le micro est refusé. */
export async function enregistre(l, surDepart) {
  reveille(); coupe();
  if (!navigator.mediaDevices || !window.MediaRecorder) throw new Error('micro');
  micro = true; session('play-and-record'); let flux = null;
  try {
    flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
    const m = new MediaRecorder(flux), bouts = []; m.ondataavailable = (e) => bouts.push(e.data);
    const fini = new Promise((r) => { m.onstop = r; }); await attends(250); m.start(); surDepart(); await attends(2500); m.stop(); await fini;
    return await importe(l, await new Blob(bouts, { type: m.mimeType }).arrayBuffer());
  } finally { if (flux) flux.getTracks().forEach((t) => t.stop()); micro = false; session('playback'); }
}
