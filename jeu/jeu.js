// jeu.js — Les Sonimaux : écouter, reconnaître, fondre, lire. Aucun geste d'écriture : le doigt ne fait que toucher et glisser.
import * as Sons from './sons.js';
import { MONSTRE, PERSO } from './banque.js';
import { GOBE, coiffe, chapeau, COFFRE, SURPRISES, BAVE, BOUM } from './gags.js';
import { bete, oeuf, ecrit, OBJET, NOMS, COUL, TRAIT, buisson, main, ico, DECOR } from './dessins.js';
// un son en panne ne doit jamais arrêter le jeu
const doux = (f) => (...x) => { try { return f(...x); } catch (e) { return undefined; } };
const S = { ...Sons, reveille: doux(Sons.reveille), coupe: doux(Sons.coupe), fx: Object.fromEntries(Object.entries(Sons.fx).map(([k, f]) => [k, doux(f)])) };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const scene = $('#scene');
$('#fond').innerHTML = DECOR; $('#bIle').innerHTML = ico('maison'); $('#bRe').innerHTML = ico('oreille');

/* ---------- le contenu : 6 lettres, 9 syllabes, 3 mots, dans l'ordre où ils deviennent lisibles ---------- */
const VOY = ['a', 'i', 'o'], CONS = ['s', 'l', 'm'], TOUT = [...VOY, ...CONS];
const MOTS = { ami: { syl: ['a', 'mi'], dit: 'Un ami !' }, lama: { syl: ['la', 'ma'], dit: 'Un lama !' }, solo: { syl: ['so', 'lo'], dit: 'Un solo de guitare !' } };
// comment la voix lit une syllabe entière (de vrais mots français, pour une prononciation sûre)
const DIRE = { sa: 'ça', si: 'si', so: 'seau', la: 'la', li: 'lit', lo: 'l’eau', ma: 'ma', mi: 'mie', mo: 'mot' };
const PARCOURS = [
  ['lettre', 'a'], ['lettre', 's'], ['syl', 'sa'], ['jeu', 4], ['etape', 1],
  ['lettre', 'i'], ['syl', 'si'], ['lettre', 'l'], ['syl', 'la'], ['syl', 'li'], ['jeu', 5], ['etape', 2],
  ['lettre', 'm'], ['syl', 'ma'], ['syl', 'mi'], ['jeu', 5], ['mot', 'ami'], ['mot', 'lama'], ['etape', 3],
  ['lettre', 'o'], ['syl', 'so'], ['syl', 'lo'], ['syl', 'mo'], ['jeu', 6], ['mot', 'solo'], ['lis', 3], ['etape', 4],
];
const FIN = PARCOURS.length;

/* ---------- ce que le jeu retient (dans ce navigateur) ---------- */
const CLE = 'sonimaux.v1';
let E = { pas: 0, eu: [], st: {}, etoiles: 0, chap: 0, tete: {}, mus: true };
try { E = { ...E, ...JSON.parse(localStorage.getItem(CLE) || '{}') }; } catch (e) { /* première partie */ }
const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(E)); } catch (e) { /* partie sans mémoire */ } };
const a = (q) => E.eu.includes(q), gagne = (q) => { if (!a(q)) E.eu.push(q); garde(); };
const lettres = () => TOUT.filter(a), syllabes = () => E.eu.filter((q) => DIRE[q]);
const note = (q, bien) => { const s = E.st[q] || (E.st[q] = [0, 0, 0]); s[bien ? 0 : 1]++; s[2] = bien ? s[2] + 1 : 0; garde(); };

/* ---------- petits outils ---------- */
let gen = 0, redit = null;
const hasard = (t) => t[Math.floor(Math.random() * t.length)];
const mele = (t) => { t = [...t]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
// une attente qui ne revient jamais si l'enfant a quitté l'écran entre-temps
const att = (p) => { const g = gen; return new Promise((ok, non) => p.then((v) => { if (g === gen) ok(v); }, (e) => { if (g === gen) non(e); })); };
const pause = (ms) => att(new Promise((r) => setTimeout(r, ms)));
// un son qui échoue ou qui traîne ne doit jamais arrêter le jeu
const sur1 = (f, max = 6000) => att(Promise.race([Promise.resolve().then(f).catch(panne), new Promise((r) => setTimeout(r, max))]));
let derniere = ''; const panne = (e) => { derniere = String((e && e.message) || e).slice(0, 160); };
addEventListener('error', (e) => panne(e.message)); addEventListener('unhandledrejection', (e) => panne(e.reason));
const dit = (t) => { $('#dit').textContent = t; return sur1(() => S.parle(t), 9000); };
const ecritSeul = (t) => { $('#dit').textContent = t; };
const pose = (html, cl) => { calmeDepuis = Date.now(); scene.className = cl; scene.innerHTML = html; };
const consigne = (f) => { redit = f; $('#bRe').hidden = !f; };
// sans voix sur l'appareil, les syllabes et les mots sont chantés en sons fondus : jamais de silence
const fond = (q, ms) => sur1(() => S.fond([...q], ms));
const sonDe = (q) => q.length === 1 ? sur1(() => S.cri(q, 950)) : sur1(async () => { if (S.muet() || !await S.parle(DIRE[q] || q)) await S.fond([...q], 260); });
function etoile(n = 1) { E.etoiles += n; garde(); const b = $('#etoiles'); for (let i = 0; i < 7 + n * 4; i++) { const s = document.createElement('i'); s.style.cssText = `left:${50 + (Math.random() - .5) * 60}%;--x:${(Math.random() - .5) * 260}px;--r:${Math.random() * 720}deg;background:${hasard(Object.values(COUL))};animation-delay:${Math.random() * .25}s`; b.append(s); setTimeout(() => s.remove(), 1900); } }
function anime(el, cl, ms = 700) { if (!el) return; el.classList.remove(cl); void el.getBoundingClientRect(); el.classList.add(cl); setTimeout(() => el.classList.remove(cl), ms); }
const BRAVO = ['Bravo !', 'Oui !', 'Super !', 'Bien écouté !', 'Incroyable !', 'Waouh, quelle oreille !'];
const vetu = (l) => coiffe(bete(l), l, E.chap ? E.tete[l] ?? -1 : -1); // la créature avec son chapeau
const zik = (oui) => { try { S.musique(oui && E.mus !== false); } catch (e) { panne(e); } };
const boumFx = () => S.bruitage('boum', S.fx.boing);
function boum(ou) { const d = document.createElement('div'); d.className = 'boumw'; d.innerHTML = BOUM; const r = ou && ou.getBoundingClientRect(); d.style.left = r ? r.left + r.width / 2 + 'px' : '50%'; d.style.top = r ? r.top + r.height / 2 + 'px' : '45%'; document.body.append(d); setTimeout(() => d.remove(), 700); anime(scene, 'secoue', 500); boumFx(); }
/** Il faut taper n fois ; si personne ne tape, ça avance tout seul. */
const tape = (el, n, coup) => att(new Promise((ok) => { let k = 0, t = 0; const toc = () => { if (k >= n) return; k++; coup(k); clearTimeout(t); if (k >= n) setTimeout(ok, 260); else t = setTimeout(toc, 3800); }; el.onpointerdown = (e) => { e.preventDefault(); toc(); }; t = setTimeout(toc, 5200); }));
function points() { const fin = PARCOURS.map((p, i) => p[0] === 'etape' ? i : -1).filter((i) => i >= 0); $('#etapes').innerHTML = fin.map((f, i) => { const d = i ? fin[i - 1] + 1 : 0; return `<i><b style="width:${Math.max(0, Math.min(1, (E.pas - d) / (f - d + 1))) * 100}%"></b></i>`; }).join(''); }

/* ---------- la main qui montre : au bout de quelques secondes sans rien faire, elle tape là où il faut toucher ---------- */
const guide = document.createElement('div'); guide.id = 'guide'; guide.innerHTML = main; guide.hidden = true; document.body.append(guide);
let calmeDepuis = Date.now(), tour = 0;
const cible = () => { const c = scene.className, vis = (t) => t.length ? t[tour % t.length] : null;
  if (c === 'ile') return $('#go'); if (c === 'fete') return $('#suite') || $('#ret');
  if (c === 'chasse') return vis($$('.buissons button:not(.vu)')); if (c === 'bulles') return $(`.bulle:not(.pop)[data-l="${scene.dataset.but}"]`);
  if (c === 'question') return vis([$('#hp'), ...$$('.cartes button:not(:disabled)')].filter(Boolean)); if (c === 'coffrew') return $('#tresor'); if (c === 'fusion' && $('.nait .oeuf')) return $('.eclosion'); if (c === 'labo') return vis($$('.cartes button')); return null; };
addEventListener('pointerdown', () => { calmeDepuis = Date.now(); guide.hidden = true; }, true);
setInterval(() => { const el = !D.open && Date.now() - calmeDepuis > 5000 ? cible() : null; if (!el) { guide.hidden = true; return; } tour++; const r = el.getBoundingClientRect(); guide.style.left = r.left + r.width * .5 + 'px'; guide.style.top = r.top + r.height * .55 + 'px'; guide.hidden = false; }, 1500);

/* ---------- l'île ---------- */
function ile(accueil = false) {
  gen++; S.coupe(); $('#bave')?.remove(); consigne(null); $('#bIle').hidden = true; points();
  const L = lettres(), SY = Object.keys(DIRE), M = Object.keys(MOTS).filter(a), labo = L.length >= 3;
  pose(`<div class="titre"><h1>Les Sonimaux</h1>${L.length ? '' : '<p>Des créatures se cachent sur l’île. Écoute leur cri, et attrape-les !</p>'}</div>
    <div class="plage">${(L.length ? L : ['s', 'a', 'm']).map((l) => `<button data-q="${l}" aria-label="${L.length ? NOMS[l] : 'Sonimal'}">${vetu(l)}</button>`).join('')}${M.map((m) => `<button data-m="${m}" aria-label="${m}">${OBJET[m]}</button>`).join('')}</div>
    <div class="actions"><button id="go" class="gros">${ico('jouer')}<span>${E.pas === 0 ? 'Jouer' : E.pas >= FIN ? 'Rejouer' : 'Continuer'}</span></button>${labo ? `<button id="labo" class="gros bis">${ico('labo')}<span>Labo</span></button>` : ''}</div>
    ${L.length ? `<div class="nid" aria-label="Les syllabes">${SY.map((q) => a(q) ? `<button data-q="${q}" aria-label="${q}">${bete(q)}</button>` : `<span>${oeuf('#e9cfa2', '#e2bf8a')}</span>`).join('')}</div>` : ''}`, 'ile');
  ecritSeul('');
  $('#go').onclick = () => { S.reveille(); S.fx.tap(); joue(); }; zik(true);
  if (labo) $('#labo').onclick = () => { S.reveille(); S.fx.tap(); leLabo(); };
  // on touche : la bête crie son son ; on insiste : elle est chatouilleuse, et change de chapeau
  $$('[data-q]', scene).forEach((b) => { let n = 0; const q = b.dataset.q; b.onclick = () => { S.reveille(); zik(true); anime(b, hasard(['saute', 'toupie', 'gelee']), 800); n++; if (q.length > 1 || n % 2) sonDe(q); else S.parle(hasard(PERSO[q])); if (E.chap && q.length === 1 && n > 1) { E.tete[q] = ((E.tete[q] ?? -1) + 2) % (E.chap + 1) - 1; garde(); b.innerHTML = vetu(q); } }; });
  const g0 = gen, vie = setInterval(() => { if (g0 !== gen) return clearInterval(vie); const t = $$('.plage button'); if (t.length) anime(hasard(t), hasard(['saute', 'gelee', 'toupie']), 800); }, 2400);
  $$('[data-m]', scene).forEach((b) => { b.onclick = () => { S.reveille(); farce(b, b.dataset.m); }; });
}
function farce(b, m) { anime(b, m === 'lama' ? 'crache' : m === 'ami' ? 'calin' : 'riffe', 1800); if (m === 'lama') S.fx.crache(); else if (m === 'ami') { S.fx.bien(); etoile(0); } else S.fx.riff(); }

/* ---------- le parcours ---------- */
async function joue() {
  gen++; const g = gen; $('#bIle').hidden = false; zik(false); S.prechauffe(['boum', 'rot', 'croque', 'canard', 'rire']); if (E.pas === 0) await dit('Bienvenue sur l’île des Sonimaux !');
  if (E.pas >= FIN) { await revise(6); await glisseSeule(hasard(syllabes())); await lisEtTrouve(2); await dit('Bravo ! Tout le monde est content de t’avoir revu.'); etoile(3); await pause(900); return ile(); }
  while (E.pas < FIN && g === gen) {
    points(); const [k, v] = PARCOURS[E.pas];
    if (k === 'lettre') await attrape(v); else if (k === 'syl') await fusion(v); else if (k === 'jeu') await revise(v);
    else if (k === 'mot') await invoque(v); else if (k === 'lis') await lisEtTrouve(v);
    E.pas++; garde();
    if (k === 'etape') { await coffre(v); return etapeFinie(v); }
  }
}
async function coffre(n) {
  consigne(null); if (E.chap >= n) return; pose(`<button class="tresor" id="tresor" aria-label="un coffre">${COFFRE}</button>`, 'coffrew'); const c = $('#tresor'); dit('Un coffre ! Tape dessus pour l’ouvrir !');
  await tape(c, 3, (k) => { anime(c, 'secoue', 400); if (k < 3) S.fx.tap(); else { c.classList.add('ouvert'); S.bruitage('coffre', S.fx.eclot); } });
  E.chap = n; lettres().forEach((l) => { E.tete[l] = n - 1; }); garde(); const h = document.createElement('div'); h.className = 'sorti'; h.innerHTML = chapeau(n - 1); c.append(h); etoile(4); await pause(700); await dit('Un nouveau chapeau !'); await pause(300);
}
function etapeFinie(n) {
  consigne(null); points(); S.fx.fete(); S.bruitage('hourra'); zik(true); etoile(4); const fin = n === 4;
  pose(`<div class="ronde">${[...lettres(), ...E.eu.filter((q) => MOTS[q])].map((q) => MOTS[q] ? OBJET[q] : vetu(q)).join('')}</div><h2>${fin ? 'Tu sais lire trois mots !' : 'Étape ' + n + ' réussie !'}</h2><div class="actions"><button id="ret" class="gros">${ico('maison')}<span>Voir l’île</span></button>${fin ? '' : `<button id="suite" class="gros bis">${ico('jouer')}<span>Encore</span></button>`}</div>`, 'fete');
  dit(fin ? 'Bravo ! Tu as attrapé tous les Sonimaux, et tu sais lire trois mots !' : 'Bravo ! Étape réussie. Tu peux t’arrêter là, ou continuer.');
  $('#ret').onclick = () => ile(); if (!fin) $('#suite').onclick = () => { S.fx.tap(); joue(); };
}

const tirage = [];
function surprise(b) { // un mauvais buisson n'est pas vide : il en sort n'importe quoi
  if (!tirage.length) tirage.push(...mele(SURPRISES)); const x = tirage.pop(), d = document.createElement('div'); d.className = 'surprise'; d.innerHTML = x.svg; b.append(d); setTimeout(() => d.remove(), 1700);
  S.bruitage(x.bruit || 'rebond', S.fx.boing); if (!x.fois) { x.fois = 1; setTimeout(() => { if (b.isConnected) dit(x.dit); }, 350); }
}
/* ---------- 1. attraper une lettre : à l'oreille, puis à l'œil ---------- */
async function attrape(l) {
  // a) trois buissons crient ; un seul fait le son cherché
  const autres = mele((lettres().length >= 2 ? lettres() : TOUT).filter((x) => x !== l)).slice(0, 2), place = mele([l, ...autres]);
  pose(`<div class="modele"><button class="hp" id="hp" aria-label="Écouter le cri">${ico('oreille')}</button></div><div class="buissons">${place.map((x) => `<button data-l="${x}" aria-label="Buisson">${buisson}<span class="cache">${bete(x)}</span></button>`).join('')}</div>`, 'chasse');
  const demande = async () => { await dit('Écoute ce cri.'); anime($('#hp'), 'bat', 1000); await sonDe(l); await dit('Touche les buissons. Qui crie pareil ?'); };
  consigne(demande); $('#hp').onclick = () => { anime($('#hp'), 'bat', 1000); sonDe(l); };
  let pret = false; const b0 = await att(new Promise((ok) => {
    $$('.buissons button').forEach((b) => { b.onclick = async () => {
      if (pret) return; anime(b, 'remue', 900);
      if (b.dataset.l === l) { pret = true; ok(b); } else { b.classList.add('vu'); setTimeout(() => b.classList.remove('vu'), 2600); await sur1(() => S.cri(b.dataset.l, 800)); if (!pret) surprise(b); }
    }; });
    demande();
  }));
  consigne(null); b0.classList.add('sort'); await sonDe(l); S.fx.bien();
  // b) la créature montre la lettre de son ventre
  pose(`<div class="portrait"><div class="vedette">${bete(l)}</div><div class="carte" style="color:${TRAIT[l]}">${ecrit(l).svg}</div></div>`, 'montre');
  await dit(l === 'i' ? 'C’est l’iguane ! Voici sa lettre.' : ({ a: 'C’est l’abeille ! Voici sa lettre.', o: 'C’est l’otarie ! Voici sa lettre.', s: 'C’est le serpent ! Voici sa lettre.', l: 'C’est la limace ! Voici sa lettre.', m: 'C’est le mouton ! Voici sa lettre.' })[l]);
  anime($('.vedette'), 'saute'); await sonDe(l); anime($('.carte'), 'bat', 1000); await sonDe(l);
  await bulles(l); gagne(l); etoile(1);
}
// c) ses lettres s'envolent dans des bulles : on n'éclate que les bonnes
async function bulles(l) {
  scene.dataset.but = l;
  const autres = lettres().filter((x) => x !== l), faux = autres.length >= 2 ? autres : TOUT.filter((x) => x !== l), N = 4;
  const liste = mele([...Array(N).fill(l), ...Array.from({ length: 5 }, (_, i) => faux[i % faux.length])]);
  pose(`<div class="ciel">${liste.map((x, i) => `<button class="bulle" data-l="${x}" aria-label="${x}" style="--d:${-(i * 1.3) % 5}s;--t:${3.6 + (i % 3) * .7}s">${ecrit(x).svg}</button>`).join('')}</div><div class="guide">${bete(l)}<div class="compte">${'<i></i>'.repeat(N)}</div></div>`, 'bulles');
  const demande = async () => { await dit('Ses lettres s’envolent ! Éclate seulement celles qui font…'); await sonDe(l); };
  consigne(demande); demande(); let n = 0, ratees = 0;
  await att(new Promise((ok) => { $$('.bulle').forEach((b) => { b.onclick = () => {
    if (b.classList.contains('pop') || n >= N) return;
    if (b.dataset.l === l) { b.classList.add('pop'); $$('.compte i')[n].className = 'ok'; n++; S.fx.tap(); S.cri(l, 520); $('.guide').style.setProperty('--gros', 1 + n * .12); $$('.bulle.aide').forEach((x) => x.classList.remove('aide')); if (n >= N) setTimeout(ok, 700); }
    else { ratees++; anime(b, 'non'); S.cri(b.dataset.l, 600); const x = $$('.bulle').find((q) => q.dataset.l === l && !q.classList.contains('pop')); if (x) x.classList.add('aide'); }
  }; }); }));
  note(l, ratees === 0); consigne(null); anime($('.guide svg'), 'saute'); S.fx.bien(); await dit(ratees ? 'Bravo, tu les as toutes !' : hasard(BRAVO)); anime($('.guide svg'), 'gelee', 900); await dit(PERSO[l][1]);
}

/* ---------- 2. fondre deux sons ---------- */
/** Glisser le doigt sous des lettres : le son suit le doigt, aussi lentement qu'il veut. */
function glisse(zone, sons, xs, { avance, course } = {}) {
  return att(new Promise((ok) => {
    let p = 0, v = null, doigt = null, fini = false; const n = sons.length, g0 = gen; let avant = 0;
    // course : d'où part la poignée et sur combien de pixels elle voyage. p = 1 quand on est arrivé (créatures en contact, bout du rail)
    const ou = (e) => { const { x0, l } = course(), r = zone.getBoundingClientRect(); return (e.clientX - r.left - x0) / l; };
    const place = () => { zone.style.setProperty('--p', p); if (avance) avance(p); };
    const bornes = xs.slice(1).map((x, i) => (x + xs[i]) / 2);
    const chanter = () => { let i = 0; while (i < n - 1 && p > bornes[i]) i++; // la fonte se fait dans une petite zone autour de chaque frontière
      const L = .045; if (i < n - 1 && p > bornes[i] - L) v.mix(sons[i], sons[i + 1], (p - bornes[i] + L) / (2 * L)); else if (i > 0 && p < bornes[i - 1] + L) v.mix(sons[i - 1], sons[i], (p - bornes[i - 1] + L) / (2 * L)); else v.mix(sons[i], sons[i], 0);
      $$('[data-i]', zone).forEach((e) => e.classList.toggle('on', +e.dataset.i === i)); };
    const fin = () => { if (v) { v.fin(.12); v = null; } };
    const calme = (f) => { try { f(); } catch (e) { panne(e); } };
    const arrive = () => { if (fini) return; fini = true; p = 1; place(); calme(() => S.fx.bien()); setTimeout(() => { calme(fin); if (g0 === gen) ok(); }, 260); };
    // tout seul jusqu'au bout : quand l'enfant a fait la moitié du chemin, ou touche le but
    const roule = () => { if (fini || roulant) return; roulant = true; calme(() => { if (!v) v = S.chante(sons[0]); }); const t = setInterval(() => { if (g0 !== gen || fini) { clearInterval(t); return; } p = Math.min(1, p + .04); place(); calme(chanter); if (p >= 1) { clearInterval(t); arrive(); } }, 30); };
    let roulant = false, essais = 0, bas = 0;
    // un nouveau doigt remplace toujours l'ancien : certains appareils oublient de dire qu'on a levé le premier
    zone.onpointerdown = (e) => { if (fini || roulant) return; e.preventDefault(); doigt = e.pointerId; try { zone.setPointerCapture(doigt); } catch (x) { /* rien */ } zone.classList.add('tenu'); calme(() => { S.reveille(); if (v) fin(); v = S.chante(sons[0]); }); avant = bas = ou(e); };
    // on avance avec le doigt d'où qu'il parte, et on le rattrape s'il est devant
    const bouge = (e) => { if (e.pointerId !== doigt || fini || roulant) return; if (g0 !== gen) return fin(); const x = ou(e), pas = Math.max(0, x - avant, Math.min(.16, x - p)); avant = x; p = Math.min(1, p + pas); place(); calme(chanter); if (p >= .85) arrive(); };
    zone.onpointermove = bouge;
    zone.onpointerup = zone.onpointercancel = (e) => { if (e.pointerId !== doigt) return; doigt = null; if (fini || roulant) return; essais++; if (p >= .5 || essais >= 3 || (bas > .85 && p < .1)) return roule(); calme(fin); zone.classList.remove('tenu'); };
    place();
  }));
}
const FRUIT = '<svg class="but" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 16c-6-7-24-3-22 15 2 15 13 24 22 20 9 4 20-5 22-20 2-18-16-22-22-15z" fill="#ff5a36" stroke="#2b1b3d" stroke-width="3"/><path d="M30 16c0-6 3-11 9-12" fill="none" stroke="#2b1b3d" stroke-width="4" stroke-linecap="round"/><path d="M34 11c6-6 13-5 16-1-5 5-11 5-16 1z" fill="#3c9a4a"/><path d="M16 28c0-5 3-8 7-8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>';
const rail = (mot) => { const e = ecrit(mot, { couleurs: [...mot].map((c) => TRAIT[c]) }); return { xs: e.xs, html: `<div class="lecture" style="--n:${e.ratio}"><div class="ecrit">${e.svg}</div><div class="rail" id="rail"><i class="fait"></i>${FRUIT}<b class="poignee">${bete(MOTS[mot] ? MOTS[mot].syl[0] : mot)}</b><span class="mainw">${main}</span></div></div>` }; };
async function liseGlisse(mot, phrase) {
  const r = rail(mot); $('.pupitre').innerHTML = r.html; const z = $('#rail'); consigne(async () => { await dit(phrase); });
  dit(phrase); await glisse(z, [...mot], r.xs, { course: () => ({ x0: 38, l: z.clientWidth - 76 }) });
  z.classList.add('mange'); S.bruitage('croque', S.fx.bien); etoile(0); anime($('.lecture'), 'bat', 600); await pause(450);
}
async function fusion(q) {
  const [c, v] = q; pose(`<div class="choc" id="choc"><div class="g">${bete(c)}</div><div class="d">${bete(v)}</div><span class="mainw">${main}</span></div>`, 'fusion');
  const phrase = 'Pousse-le doucement vers son copain, et écoute.'; consigne(() => dit(phrase)); dit(phrase);
  const z = $('#choc'), G = $('.g', z), D = $('.d', z);
  await glisse(z, [c, v], [.25, .85], { course: () => ({ x0: G.offsetWidth / 2, l: Math.max(40, z.clientWidth - D.offsetWidth - G.offsetWidth * .6) }), avance: (p) => { G.style.left = p * Math.max(40, z.clientWidth - D.offsetWidth - G.offsetWidth * .6) + 'px'; D.style.transform = p > .5 ? `scale(${1 + (p - .5) * .3})` : ''; } });
  pose(`<div class="eclosion"><div class="nait">${oeuf(COUL[c], COUL[v])}</div></div><div class="pupitre"></div>`, 'fusion'); consigne(null);
  boum(); const N = $('.nait'); dit('Toc toc toc ! Tape sur l’œuf !');
  await tape($('.eclosion'), 3, (k) => { N.style.setProperty('--f', k); anime(N, 'secoue', 400); S.fx.tap(); if (k === 2) S.fx.prout(); }); S.fx.eclot(); etoile(0); $('.nait').innerHTML = bete(q); $('.nait').classList.add('ne'); await pause(500);
  await fond(q, 420); await sonDe(q); gagne(q);
  await liseGlisse(q, 'Emmène-le jusqu’à la pomme, et lis avec moi.'); anime($('.nait'), 'saute'); await sonDe(q);
  etoile(1); await dit(hasard(BRAVO));
}
async function glisseSeule(q) { pose(`<div class="eclosion"><div class="nait">${bete(q)}</div></div><div class="pupitre"></div>`, 'fusion'); await liseGlisse(q, 'Emmène-le jusqu’à la pomme, et lis.'); await sonDe(q); await dit(hasard(BRAVO)); }

/* ---------- 3. reconnaître : on entend, on trouve ce qui est écrit ---------- */
async function revise(n) {
  // d'abord ce qui est fragile, puis le plus récent
  const poids = (q) => { const s = E.st[q]; return (s ? s[1] * 2 - s[2] : 3) + E.eu.indexOf(q) * .15 + Math.random(); };
  const file = E.eu.filter((q) => !MOTS[q]).sort((x, y) => poids(y) - poids(x)); while (file.length < n) file.push(file[file.length % Math.max(1, E.eu.length)]);
  const serie = file.slice(0, n); let rattrapes = 0;
  for (let i = 0; i < serie.length; i++) { const juste = await question(serie[i], i === 0); if (!juste && rattrapes < 3) { rattrapes++; serie.splice(Math.min(serie.length, i + 2), 0, serie[i]); } }
  // le ventre plein : un rot monumental
  const G = $('#hp'); if (G) { $('.cartes').innerHTML = ''; await sur1(() => S.parle(MONSTRE[7])); anime(G, 'rote', 1500); S.bruitage('rot', S.fx.prout); anime(scene, 'secoue', 900); G.style.setProperty('--v', 0); etoile(3); await pause(1400); await sur1(() => S.parle(MONSTRE[5])); } else etoile(2);
}
let repu = 0;
async function question(q, premiere) {
  const memes = q.length === 1 ? lettres() : syllabes(), pool = memes.length >= 2 ? memes : q.length === 1 ? TOUT : ['sa', 'la', 'si'];
  // les voisins les plus proches d'abord : même consonne ou même voyelle
  const pres = mele(pool.filter((x) => x !== q)).sort((x, y) => [...y].filter((c) => q.includes(c)).length - [...x].filter((c) => q.includes(c)).length).slice(0, 2);
  const cartes = mele([q, ...pres]);
  if (premiere) repu = 0; pose(`<button class="gobe" id="hp" style="--v:${repu}" aria-label="Réécouter">${GOBE}</button><div class="cartes">${cartes.map((x) => `<button data-l="${x}" aria-label="${x}">${ecrit(x).svg}</button>`).join('')}</div>`, 'question');
  const demande = async () => { if (premiere) { premiere = false; await sur1(() => S.parle(MONSTRE[0])); await dit('Gobe-Tout a faim ! Donne-lui ce qu’il demande.'); } anime($('#hp'), 'parle', 1000); await sonDe(q); };
  consigne(demande); $('#hp').onclick = () => { anime($('#hp'), 'bat', 1000); sonDe(q); }; if (!premiere) ecritSeul(''); demande();
  const G = $('#hp'), vole = async (b) => { const x = b.getBoundingClientRect(), y = G.getBoundingClientRect(); b.style.transition = 'transform .32s cubic-bezier(.4,-.4,.8,1)'; b.style.transform = `translate(${y.left + y.width / 2 - x.left - x.width / 2}px,${y.top + y.height * .66 - x.top - x.height / 2}px) scale(.35)`; b.style.zIndex = 4; G.classList.add('grand'); await pause(330); G.classList.remove('grand'); };
  let fautes = 0; const encore = () => !fini; let fini = false;
  await att(new Promise((ok) => { $$('.cartes button').forEach((b) => { b.onclick = async () => {
    if (b.disabled) return;
    if (b.dataset.l === q) { $$('.cartes button').forEach((x) => { x.disabled = true; }); fini = true; b.classList.add('juste'); S.fx.bien(); await vole(b); b.style.opacity = 0; ok(); }
    else { fautes++; b.disabled = true; await vole(b); if (!encore()) return; // il goûte, il n'aime pas, il recrache
      const gag = hasard(['beurk', 'hoquet', 'fumee']); anime(G, gag, 1300); S.fx.prout(); b.style.transition = 'transform .6s cubic-bezier(.2,1.6,.5,1)'; b.style.transform = 'rotate(360deg)'; await sur1(() => S.parle(gag === 'hoquet' ? MONSTRE[6] : gag === 'fumee' ? MONSTRE[3] : MONSTRE[4])); b.style.transform = ''; if (!encore()) return; await sonDe(b.dataset.l); await pause(200); if (!encore()) return; await sonDe(q); if (fautes >= 2) $(`.cartes [data-l="${q}"]`)?.classList.add('aide'); }
  }; }); }));
  note(q, fautes === 0); consigne(null); repu = Math.min(6, repu + 1); G.style.setProperty('--v', repu); anime(G, 'mache', 900); await sur1(() => S.bruitage('croque', S.fx.tap)); await pause(500); await sonDe(q); if (repu % 2 === 0) await sur1(() => S.parle(MONSTRE[repu % 4 ? 1 : 2])); return fautes === 0;
}

/* chaque mot lu déclenche son grand numéro */
async function gag(m) {
  if (m === 'lama') {
    S.bruitage('crachat', S.fx.crache); await pause(350); document.body.insertAdjacentHTML('beforeend', BAVE); const B = $('#bave'), g0 = gen; dit('Oh non ! Il a craché partout ! Nettoie l’écran, vite !');
    await att(new Promise((ok) => { let reste = $$('.tache', B).length; const ote = (t) => { if (t.classList.contains('parti')) return; t.classList.add('parti'); S.fx.tap(); if (!--reste) setTimeout(ok, 350); }; B.onpointerdown = B.onpointermove = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('.tache'); if (t && (e.type === 'pointerdown' || e.buttons)) ote(t); }; setTimeout(() => { if (g0 === gen) $$('.tache', B).forEach((t, i) => setTimeout(() => ote(t), i * 250)); }, 8000); })); B.remove(); S.fx.bien(); etoile(1);
  } else if (m === 'ami') { const N = $('.nuage'); N.classList.add('enorme'); dit('Gros câlin !'); S.fx.fete(); etoile(3); await pause(2400); N.classList.remove('enorme'); await pause(400);
  } else { // le concert
    S.tais(); scene.classList.add('scene-rock'); const R = document.createElement('div'); R.className = 'ronde rock'; R.innerHTML = lettres().map(vetu).join(''); $('.duo').replaceWith(R); $('.pupitre').innerHTML = ''; S.bruitage('guitare', S.fx.riff); $$('svg', R).forEach((x) => { x.onpointerdown = () => { etoile(0); S.fx.tap(); }; }); for (let i = 0; i < 4; i++) { etoile(1); await pause(1200); } S.bruitage('hourra', S.fx.fete); await pause(900); scene.classList.remove('scene-rock');
  }
}

/* ---------- 4. les mots : on lit, et la chose tombe du ciel ---------- */
async function invoque(m) {
  const M = MOTS[m];
  pose(`<div class="nuage"></div><div class="duo">${M.syl.map((q) => bete(q)).join('')}</div><div class="pupitre"></div>`, 'mot'); await dit('Un mot magique ! Lis-le, et quelque chose va tomber du ciel.');
  await liseGlisse(m, 'Emmène-le jusqu’à la pomme, et lis le mot.');
  consigne(null); await fond(m, 230); S.fx.chute(); $('.nuage').innerHTML = OBJET[m]; $('.nuage').classList.add('tombe'); await pause(900); $('.nuage').classList.remove('tombe'); etoile(3); await dit(M.dit); gagne(m);
  farce($('.nuage'), m); await gag(m);
  // puis on le refait, syllabe par syllabe, à l'oreille
  const leurres = mele([...syllabes(), ...lettres().filter((x) => VOY.includes(x) && M.syl[0] === 'a')].filter((x) => !M.syl.includes(x))).slice(0, 2), tuiles = mele([...M.syl, ...leurres]);
  pose(`<div class="petit">${OBJET[m]}</div><div class="cases">${M.syl.map(() => '<i></i>').join('')}</div><div class="cartes">${tuiles.map((x) => `<button data-l="${x}" aria-label="${x}">${ecrit(x).svg}</button>`).join('')}</div>`, 'question');
  const demande = async () => { await dit('Il s’est échappé ! Rappelle-le.'); await sonDe(m); }; consigne(demande); demande(); let k = 0, fautes = 0;
  await att(new Promise((ok) => { $$('.cartes button').forEach((b) => { b.onclick = async () => {
    if (b.disabled || k >= M.syl.length) return; const x = b.dataset.l;
    if (x === M.syl[k]) { b.disabled = true; b.classList.add('pris'); $$('.cases i')[k].innerHTML = ecrit(x).svg; k++; $$('.cartes .aide').forEach((y) => y.classList.remove('aide')); if (k === M.syl.length) ok(); else await sonDe(x); }
    else { fautes++; anime(b, 'non'); S.fx.prout(); await pause(420); await sonDe(x); if (fautes >= 2) $(`.cartes [data-l="${M.syl[k]}"]`)?.classList.add('aide'); }
  }; }); }));
  consigne(null); await sonDe(M.syl[M.syl.length - 1]); note(m, fautes === 0); $('.petit').classList.add('la'); S.fx.bien(); etoile(1); await dit(M.dit);
}
async function lisEtTrouve(n) {
  const L = Object.keys(MOTS).filter(a);
  for (const m of mele(L).slice(0, n)) {
    pose(`<div class="affiche">${ecrit(m).svg}</div><div class="cartes objets">${mele(L).map((x) => `<button data-l="${x}" aria-label="image">${OBJET[x]}</button>`).join('')}</div>`, 'question');
    const demande = () => dit('Lis le mot, puis touche la bonne image.'); consigne(demande); demande(); let fautes = 0;
    await att(new Promise((ok) => { $$('.cartes button').forEach((b) => { b.onclick = async () => { if (b.disabled) return; if (b.dataset.l === m) { $$('.cartes button').forEach((x) => { x.disabled = true; }); b.classList.add('juste'); ok(b); } else { fautes++; b.disabled = true; anime(b, 'non'); S.fx.boing(); await pause(350); await fond(m, 380); if (fautes >= 2) $(`.cartes [data-l="${m}"]`)?.classList.add('aide'); } }; }); }));
    note(m, fautes === 0); consigne(null); farce($('.juste'), m); await pause(700); await dit(MOTS[m].dit); etoile(1); await pause(500);
  }
}

/* ---------- le labo : fusionner n'importe quoi, pour rire ---------- */
function leLabo() {
  gen++; S.coupe(); zik(false); $('#bIle').hidden = false; let choix = [], occupe = false; const L = lettres();
  pose(`<div class="cuve"><div class="res"></div><div class="fentes"><i></i><i></i></div></div><div class="cartes petites">${L.map((l) => `<button data-l="${l}" aria-label="${l}">${bete(l)}</button>`).join('')}</div>`, 'labo');
  const phrase = 'Choisis deux Sonimaux, et mélange-les !'; consigne(() => dit(phrase)); dit(phrase);
  $$('.cartes button').forEach((b) => { b.onclick = async () => {
    if (occupe) return; if (!choix.length) { $('.res').innerHTML = ''; $$('.fentes i').forEach((i) => { i.innerHTML = ''; }); }
    choix.push(b.dataset.l); $$('.fentes i')[choix.length - 1].innerHTML = bete(b.dataset.l); if (choix.length < 2) return void sonDe(b.dataset.l);
    occupe = true; const [x, y] = choix, R = $('.res'), q = x + y; anime($('.cuve'), 'tremble', 900); await fond(q, 480);
    if (DIRE[q]) { S.fx.eclot(); R.innerHTML = `<div class="nait ne">${bete(q)}</div>`; await sonDe(q); if (!a(q)) gagne(q); ecritSeul('Ça se lit !'); }
    else if (VOY.includes(x) && (y === 's' || y === 'l')) { S.fx.eclot(); R.innerHTML = `<div class="nait envers">${bete(q)}</div>`; S.fx.prout(); await dit('Oh ! À l’envers, il marche à reculons.'); await fond(q, 350); }
    else if (x === y) { R.innerHTML = `<div class="nait geant">${bete(x)}</div>`; S.fx.boing(); await sur1(() => S.cri(x, 1800)); await dit('Un géant !'); }
    else { S.fx.prout(); R.innerHTML = '<div class="pouf"></div>'; await dit('Pouf ! Ces deux-là ne font pas de syllabe.'); }
    choix = []; occupe = false;
  }; });
}

/* ---------- le coin des parents ---------- */
const D = $('#parents'); let sur = false;
const EXEMPLE = { a: 'aaaa, comme abeille', i: 'iiii, comme iguane', o: 'oooo, comme otarie', s: 'ssss, comme serpent, sans dire « sse »', l: 'llll, langue collée en haut, sans dire « le »', m: 'mmmm, bouche fermée, sans dire « me »' };
// L'application Claude (téléphone, tablette) n'ouvre jamais le micro aux pages : inutile d'y montrer un bouton qui échoue.
const UA = navigator.userAgent, APPLI = !!window.claude && (/; wv\)/.test(UA) || (/iPhone|iPad|Macintosh/.test(UA) && navigator.maxTouchPoints > 1 && !/Safari\//.test(UA)));
const memo = (v) => { try { if (v) sessionStorage.setItem('sonimaux.micro', v); else { const x = sessionStorage.getItem('sonimaux.micro'); sessionStorage.removeItem('sonimaux.micro'); return x; } } catch (e) { /* rien */ } return null; };
function parents(msg = '', ou = '') {
  const etat = (q) => { const s = E.st[q]; return !a(q) ? 'pas encore vu' : !s ? 'découvert' : `${s[0]} fois juste du premier coup, ${s[1]} fois à revoir`; };
  D.innerHTML = `<div class="tete"><h2>Coin des parents</h2><button id="pX" class="lien">Fermer</button></div>
   <p>Prêtez votre voix aux Sonimaux : tenez chaque son deux secondes, sans ajouter de « e » à la fin. Sans enregistrement, le jeu utilise ses propres voix.</p>${APPLI ? '<p class="note"><b>Ici, l’application Claude bloque le micro.</b> Enregistrez vos sons une seule fois sur un ordinateur, ou dans Chrome ou Safari, avec le même compte : ils arriveront ici tout seuls.</p>' : ''}
   <ul class="voix">${TOUT.map((l) => `<li><b style="color:${TRAIT[l]}">${ecrit(l).svg}</b><span>${EXEMPLE[l]}<small>${S.aVoix(l) ? 'Votre voix' : 'Voix du jeu'}</small></span><span class="bt">${APPLI ? '' : `<button data-e="${l}">Enregistrer</button>`}<button data-j="${l}">Écouter</button>${S.aVoix(l) ? `<button data-o="${l}">Effacer</button>` : ''}<label>Fichier<input type="file" accept="audio/*" data-f="${l}" id="f-${l}"></label></span><em class="avis" role="status">${ou === l ? msg : ''}</em></li>`).join('')}</ul>
   <p id="pMsg" role="status">${ou ? '' : msg}</p><p class="mini">${S.suitCompte() ? 'Vos sons suivent votre compte Claude et restent privés. La partie reste sur cet appareil.' : 'Les sons et la partie restent sur cet appareil.'}</p>
   <h3>Où en est l’enfant</h3><ul class="bilan">${[...TOUT, ...Object.keys(DIRE), ...Object.keys(MOTS)].map((q) => `<li class="${a(q) ? 'vu' : ''}"><b>${q}</b> ${etat(q)}</li>`).join('')}</ul>
   <p class="bt"><button id="pM">Musique : ${E.mus === false ? 'non' : 'oui'}</button></p>
   <h3>Aller à une étape</h3><p class="bt">${[1, 2, 3, 4].map((n) => `<button data-s="${n}">Étape ${n}</button>`).join('')}</p>
   <p class="mini">Version 5${derniere ? ' · dernier souci : ' + derniere.replace(/[<&]/g, ' ') : ''}</p>
   <h3>Recommencer</h3><p class="bt"><button id="pR">${sur ? 'Oui, effacer la partie' : 'Effacer la partie'}</button></p>`;
  $('#pX').onclick = () => D.close(); $('#pM').onclick = () => { E.mus = E.mus === false; garde(); zik(false); parents(); };
  $$('[data-j]', D).forEach((b) => { b.onclick = () => { S.reveille(); S.cri(b.dataset.j, 1400); }; });
  $$('[data-o]', D).forEach((b) => { b.onclick = async () => { await S.oublie(b.dataset.o); parents('Son effacé.'); }; });
  $$('[data-e]', D).forEach((b) => { b.onclick = async () => {
    const l = b.dataset.e, avis = $('.avis', b.closest('li')); $$('button,input', D).forEach((x) => { x.disabled = true; }); avis.textContent = 'Autorisez le micro si on vous le demande…'; memo(l);
    try { const ok = await S.enregistre(l, () => { b.classList.add('rec'); b.textContent = 'Allez-y !'; avis.textContent = `Tenez le son : ${EXEMPLE[l]}`; }); memo(); parents(ok ? 'C’est enregistré. Écoutez le résultat.' : 'Le son était trop court ou trop faible. Essayez encore, plus près du micro.', l); if (ok) S.cri(l, 1400); }
    catch (e) { parents(e && e.name === 'NotFoundError' ? 'Aucun micro trouvé sur cet appareil.' : 'Le micro est refusé. Si vous venez de l’autoriser, touchez encore « Enregistrer ». Sinon, autorisez-le dans le navigateur ou choisissez un fichier audio.', l); setTimeout(memo, 4000); }
  }; });
  $$('[data-f]', D).forEach((i) => { i.onchange = async () => { const f = i.files[0]; if (!f) return; try { const ok = await S.importe(i.dataset.f, await f.arrayBuffer()); parents(ok ? 'Fichier ajouté.' : 'Le son du fichier est trop court ou trop faible.', i.dataset.f); if (ok) S.cri(i.dataset.f, 1400); } catch (e) { parents('Ce fichier n’a pas pu être lu.', i.dataset.f); } }; });
  $$('[data-s]', D).forEach((b) => { b.onclick = () => { const n = +b.dataset.s, d = n === 1 ? 0 : PARCOURS.findIndex((p) => p[0] === 'etape' && p[1] === n - 1) + 1; E.chap = n - 1; E.eu = PARCOURS.slice(0, d).filter((p) => ['lettre', 'syl', 'mot'].includes(p[0])).map((p) => p[1]); E.pas = d; garde(); D.close(); ile(); }; });
  $('#pR').onclick = () => { if (!sur) { sur = true; parents(); $('#pR').focus(); } else { sur = false; E = { pas: 0, eu: [], st: {}, etoiles: 0, chap: 0, tete: {}, mus: E.mus }; garde(); D.close(); ile(); } };
}
// un appui long, pour que l'enfant n'y entre pas par hasard
let tenu = 0; const bp = $('#bPar');
const ouvre = () => { gen++; S.coupe(); zik(false); $('#bave')?.remove(); sur = false; parents(); D.showModal(); };
bp.onpointerdown = () => { bp.classList.add('tient'); tenu = setTimeout(() => { bp.classList.remove('tient'); ouvre(); }, 900); };
bp.onpointerup = bp.onpointerleave = bp.onpointercancel = () => { clearTimeout(tenu); bp.classList.remove('tient'); };
bp.onclick = () => ecritSeul('Parents : gardez le doigt appuyé une seconde.'); bp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); ouvre(); } };
D.addEventListener('close', () => ile());

$('#bIle').onclick = () => { S.fx.tap(); ile(); };
$('#bRe').onclick = () => { if (redit) redit(); };
addEventListener('pointerdown', S.reveille, { capture: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { S.coupe(); zik(false); } else if (scene.className === 'ile') zik(true); });
document.addEventListener('contextmenu', (e) => e.preventDefault());
S.quandSons(() => { if (D.open && !$('button:disabled', D)) parents('Vos sons sont arrivés.'); });
S.charge().then(S.relie); ile(true);
{ const l = memo(); if (l) { ouvre(); parents('Le micro vient d’être autorisé. Touchez encore « Enregistrer ».', l); } } // accepter le micro recharge la page
window.__sonimaux = { get E() { return E; }, S, PARCOURS };
