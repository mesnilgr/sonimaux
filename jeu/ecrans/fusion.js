// fusion.js — fondre des sons en glissant le doigt
import { S, $, $$, gen, hasard, att, pause, dit, pose, consigne, fond, sonDe, etoile, anime, BRAVO, boum, tape, panne } from '../outils.js';
import { sonsDe, motsDe } from '../graphemes.js';
import { MOTS, DIRE } from '../contenu.js';
import { gagne } from '../etat.js';
import { bete, oeuf, ecrit, COUL, TRAIT, main } from '../dessins.js';
/** Glisser le doigt sous des lettres : le son suit le doigt, aussi lentement qu'il veut. */
export function glisse(zone, sons, xs, { avance, course } = {}) {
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
export const rail = (mot) => { const e = ecrit(mot, { couleurs: motsDe(mot).flatMap(sonsDe).map((c) => TRAIT[c]) }); return { xs: e.xs, html: `<div class="lecture" style="--n:${e.ratio}"><div class="ecrit">${e.svg}</div><div class="rail" id="rail"><i class="fait"></i>${FRUIT}<b class="poignee">${bete(mot in MOTS ? MOTS[mot].syl[0] : mot in DIRE ? mot : 'l')}</b><span class="mainw">${main}</span></div></div>` }; };
export async function liseGlisse(mot, phrase) {
  const r = rail(mot); $('.pupitre').innerHTML = r.html; const z = $('#rail'); consigne(async () => { await dit(phrase); });
  dit(phrase); await glisse(z, motsDe(mot).flatMap(sonsDe), r.xs, { course: () => ({ x0: 38, l: z.clientWidth - 76 }) });
  z.classList.add('mange'); S.bruitage('croque', S.fx.bien); etoile(0); anime($('.lecture'), 'bat', 600); await pause(450);
}
export async function fusion(q) {
  const [c, v] = sonsDe(q); pose(`<div class="choc" id="choc"><div class="g">${bete(c)}</div><div class="d">${bete(v)}</div><span class="mainw">${main}</span></div>`, 'fusion');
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
export async function glisseSeule(q) { pose(`<div class="eclosion"><div class="nait">${bete(q)}</div></div><div class="pupitre"></div>`, 'fusion'); await liseGlisse(q, 'Emmène-le jusqu’à la pomme, et lis.'); await sonDe(q); await dit(hasard(BRAVO)); }
