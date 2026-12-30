// scenes.js — le petit théâtre : trois personnages, des verbes, et les bêtes qui n'existent pas.
// Un verbe marche avec n'importe quel personnage : verbe(acteur, cible, court). court = la version fausse, vite jouée.
import { S, $, $$, att, pause, dit, sur1, anime, boum, etoile, mele, hasard } from './outils.js';
import { bete } from './dessins.js';
import { SURPRISES } from './gags.js';
import { sonsDe } from './graphemes.js';
import { VOY } from './contenu.js';
const enc = '#2b1b3d', O = `stroke="${enc}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const oeil = (x, y, r = 11) => `<g class="oeil"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * .15}" cy="${y + r * .15}" r="${r * .55}" fill="${enc}"/><circle cx="${x + r * .4}" cy="${y - r * .2}" r="${r * .2}" fill="#fff"/></g>`;

/* ---------- les personnages ---------- */
export const PERSOS = {
  malo: { nom: 'Malo', haut: 1, tete: [50, 12], voici: 'Voici Malo ! Il est énorme, et il se cogne partout.', salut: 'Salut ! Moi, c’est Malo !', hein: 'Hein ? Moi ?', aie: 'Aïe, aïe, aïe !', sale: 'Oh non ! Mes beaux poils !', rit: 'Ho ho ! Pardon !',
    svg: `<svg viewBox="0 0 240 230"><path d="M70 40Q50 26 52 2q20 8 34 24zM170 40q20-14 18-38-20 8-34 24z" fill="#fff3dc" ${O}/><g class="bras"><path d="M42 118Q8 130 10 176" fill="none" stroke="#1c9aa0" stroke-width="30" stroke-linecap="round"/><path d="M198 118q34 12 32 58" fill="none" stroke="#1c9aa0" stroke-width="30" stroke-linecap="round"/></g><path d="M82 206v18M158 206v18" stroke="#1c9aa0" stroke-width="30" stroke-linecap="round"/><path d="M120 22c52 0 82 32 84 80l12 14-12 8 8 18-14 4 4 20-18 0-2 18-20-6-10 14-18-10-14 14-14-14-18 10-10-14-20 6-2-18-18 0 4-20-14-4 8-18-12-8 12-14c2-48 32-80 84-80z" fill="#2cc0c0" ${O}/><path d="M120 116c34 0 50 18 50 38s-20 32-50 32-50-12-50-32 16-38 50-38z" fill="#bdf0ea"/>${oeil(92, 66, 17)}${oeil(148, 66, 17)}<path d="M66 42q18-14 38-2M136 40q20-12 38 2" fill="none" stroke="${enc}" stroke-width="8" stroke-linecap="round"/><path class="bouche" d="M78 94q42 20 84 0-4 30-42 30T78 94z" fill="#7a1f3d" ${O}/><path d="M88 99l6-16 10 20zM136 103l10-20 6 16z" fill="#fff"/><path d="M108 134l12 8 12-8v22l-12-8-12 8z" fill="#ff5a3c" ${O}/></svg>` },
  milo: { nom: 'Milo', haut: .56, tete: [50, 24], voici: 'Voici Milo ! Il est minuscule, et il fait des grosses bêtises.', salut: 'Coucou ! Moi, c’est Milo !', hein: 'Hein ? Pas moi !', aie: 'Ouille, ouille, ouille !', sale: 'Beurk ! Je suis tout collant !', rit: 'Hi hi hi ! C’est moi !',
    svg: `<svg viewBox="0 0 200 200"><circle cx="42" cy="50" r="38" fill="#ffc21a" ${O}/><circle cx="42" cy="50" r="22" fill="#ff9db0"/><circle cx="158" cy="50" r="38" fill="#ffc21a" ${O}/><circle cx="158" cy="50" r="22" fill="#ff9db0"/><path d="M152 150q44 4 36-44" fill="none" stroke="${enc}" stroke-width="7" stroke-linecap="round"/><path d="M100 28c40 0 58 28 58 62 0 44-22 74-58 74s-58-30-58-74c0-34 18-62 58-62z" fill="#ffd34d" ${O}/><ellipse cx="100" cy="134" rx="30" ry="24" fill="#fff3dc"/>${oeil(80, 76, 14)}${oeil(122, 76, 14)}<circle cx="101" cy="94" r="7" fill="${enc}"/><path class="bouche" d="M84 104q17 14 34 0-3 18-17 18t-17-18z" fill="#7a1f3d"/><path d="M94 107h14v9H94z" fill="#fff"/><path d="M56 92l-30-6M56 99l-30 6M146 92l30-6M146 99l30 6" stroke="${enc}" stroke-width="4" stroke-linecap="round"/><path d="M62 156h34v36H42q0-20 20-20zM104 156h34v16q20 0 20 20h-54z" fill="#ff5a3c" ${O}/></svg>` },
  lola: { nom: 'Lola', haut: 1.12, tete: [56, 9], voici: 'Voici Lola ! Elle est très haute, et très, très chic.', salut: 'Bonjour, bonjour ! Moi, c’est Lola !', hein: 'Hein ? Jamais de la vie !', aie: 'Aïe ! Mon cou !', sale: 'Quelle horreur ! Ma coiffure !', rit: 'Oups ! Pas fait exprès !',
    svg: `<svg viewBox="0 0 170 270"><path d="M44 214v46M66 218v42M106 218v42M126 214v46" stroke="#e8729a" stroke-width="15" stroke-linecap="round"/><path d="M36 256h18v10H34zM58 256h18v10H56zM98 256h18v10H96zM118 256h18v10h-20z" fill="#7d3fc4"/><path d="M24 178q-18 4-16 28" fill="none" stroke="#e8729a" stroke-width="8" stroke-linecap="round"/><path d="M74 66h36l6 92q26 8 26 38 0 32-58 32t-62-32q0-30 40-42z" fill="#ff9dbd" ${O}/><g fill="#e8488a"><circle cx="92" cy="96" r="8"/><circle cx="102" cy="124" r="9"/><circle cx="84" cy="146" r="8"/><circle cx="56" cy="190" r="12"/><circle cx="92" cy="200" r="13"/><circle cx="122" cy="184" r="10"/></g><path d="M74 66q20 16 38 0" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="1 11" stroke-linecap="round"/><path d="M70 30L50 18M116 30l20-12" stroke="#ff9dbd" stroke-width="13" stroke-linecap="round"/><path d="M92 20c28 0 40 12 40 30 0 20-16 30-40 30S52 70 52 50s12-30 40-30z" fill="#ff9dbd" ${O}/><path d="M72 20q-6-20 18-18 26-4 22 18-20 10-40 0z" fill="#7d3fc4" ${O}/><circle cx="92" cy="6" r="7" fill="#ffc21a"/>${oeil(78, 44, 11)}${oeil(110, 44, 11)}<path d="M66 36l-8-6M64 43l-9-1M122 36l8-6M124 43l9-1" stroke="${enc}" stroke-width="4" stroke-linecap="round"/><path class="bouche" d="M80 62q13 10 26 0-3 13-13 13T80 62z" fill="#c0254f"/></svg>` },
};
const BOUE = '<svg class="boue" viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><g fill="#7a4a22"><path d="M46 26c24-14 50-10 62 4 16-10 44 0 40 22-4 18-22 10-26 24-2 16-16 18-18 0-14 6-18 26-28 16-8-10 6-20-8-24-26-2-40-28-22-42z"/><path d="M40 122c20-16 38-4 44 8 14 0 18 18 8 26-10 6-14-2-20 10-8 12-18 0-14-10-16-4-34-20-18-34zM118 108c20-10 42 4 40 20 0 14-16 12-16 26-2 14-16 10-14-4-16-6-28-30-10-42z"/></g><g fill="#a5713c"><circle cx="70" cy="40" r="7"/><circle cx="128" cy="44" r="6"/><circle cx="62" cy="134" r="6"/><circle cx="140" cy="124" r="6"/></g></svg>';
const PANSEMENT = '<svg class="pansement" viewBox="0 0 100 70" aria-hidden="true"><path d="M50 4c18 0 26 14 26 34H24C24 18 32 4 50 4z" fill="#ff7f7f" stroke="#2b1b3d" stroke-width="4"/><g transform="rotate(-14 50 40)"><rect x="8" y="26" width="84" height="26" rx="13" fill="#ffe0b0" stroke="#2b1b3d" stroke-width="4"/><rect x="36" y="27" width="28" height="24" fill="#fff3dc"/></g></svg>';
const MOUSSE = `<svg class="mousse" viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true">${[[50, 60, 30], [100, 34, 34], [150, 62, 28], [40, 118, 32], [96, 100, 36], [156, 122, 34], [70, 164, 30], [130, 170, 30]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#bfeaf2" stroke-width="4"/>`).join('')}</svg>`;
/** Un personnage sur scène. etat : '', 'mal' ou 'sale'. */
export const acteur = (p, etat = '') => { const P = PERSOS[p]; return `<div class="acteur p-${p}" data-p="${p}" style="--h:${P.haut};--tx:${P.tete[0]}%;--ty:${P.tete[1]}%"><div class="peau">${P.svg}${etat === 'sale' ? BOUE : etat === 'mal' ? PANSEMENT : ''}</div></div>`; };
export const theatre = () => `<div class="theatre">${mele(Object.keys(PERSOS)).map((p) => `<button class="place" data-p="${p}" aria-label="${PERSOS[p].nom}">${acteur(p)}</button>`).join('')}</div>`;

/* ---------- animer sans jamais bloquer ---------- */
const bouge = (el, cadres, ms, o = {}) => { try { el.animate(cadres, { duration: ms, easing: 'ease-in-out', fill: 'none', ...o }); } catch (e) { /* vieux navigateur : pas d'animation, l'histoire continue */ } return pause(ms); };
const met = (el, html, ms) => { el.insertAdjacentHTML('beforeend', html); const x = el.lastElementChild; if (ms) setTimeout(() => x.remove(), ms); return x; };
const entre = (A, B) => { const a = A.getBoundingClientRect(), b = B.getBoundingClientRect(); return [b.left + b.width / 2 - a.left - a.width / 2, b.top + b.height / 2 - a.top - a.height / 2]; };
const vole = (html, A, B, ms, haut = 90) => { const d = met(document.body, `<div class="projectile">${html}</div>`, ms + 60), r = A.getBoundingClientRect(), [x, y] = entre(A, B); d.style.left = r.left + r.width / 2 + 'px'; d.style.top = r.top + r.height / 2 + 'px';
  return bouge(d, [{ transform: 'translate(-50%,-50%) scale(.4)' }, { transform: `translate(calc(-50% + ${x / 2}px),calc(-50% + ${y / 2 - haut}px)) scale(1.1) rotate(200deg)`, easing: 'ease-in' }, { transform: `translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) scale(1) rotate(420deg)` }], ms); };
const peau = (el) => $('.peau', el), P = (el) => PERSOS[el.dataset.p];
const parle = (t) => sur1(() => S.parle(t), 4000);
const MOTTE = '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M40 6c14-4 18 8 26 12s8 18 4 26-4 22-18 24-20 8-32 0S2 46 8 32 24 10 40 6z" fill="#7a4a22" stroke="#2b1b3d" stroke-width="4"/><circle cx="30" cy="30" r="6" fill="#a5713c"/><circle cx="52" cy="46" r="7" fill="#a5713c"/></svg>';
const TOMBES = [...SURPRISES.map((x) => x.svg), MOTTE];
export const propre = (el) => $$('.boue,.pansement,.mousse,.tournis', el).forEach((x) => x.remove());

/* ---------- les verbes ---------- */
export const VERBES = {
  /** « Malo a mal. » : quelque chose d'idiot lui tombe sur la tête. */
  async mal(A, _, court) {
    const d = met(A, `<div class="chute">${hasard(TOMBES)}</div>`, court ? 900 : 1300); S.fx.chute(); await bouge(d, [{ transform: 'translate(-50%,-70vh) rotate(-60deg)' }, { transform: 'translate(-50%,0)', easing: 'ease-out' }], 700, { easing: 'cubic-bezier(.6,0,1,.7)' });
    bouge(peau(A), [{ transform: 'none' }, { transform: 'scale(1.35,.45)' }, { transform: 'scale(.85,1.2)' }, { transform: 'none' }], 700); boum(A); if (court) return pause(500);
    met(peau(A), PANSEMENT); met(A, '<div class="tournis"><i></i><i></i><i></i></div>', 4200); await parle(P(A).aie); bouge(peau(A), [{ transform: 'none' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'none' }], 1300); await pause(1000);
  },
  /** « Lola a sali Malo. » : une motte de boue, et la cible s'ébroue sur l'autre. */
  async salir(A, C, court) {
    bouge(peau(A), [{ transform: 'none' }, { transform: 'rotate(-14deg) scale(1.08)' }, { transform: 'rotate(12deg)' }, { transform: 'none' }], 700); S.fx.boing(); await pause(250); await vole(MOTTE, A, C, court ? 450 : 800);
    S.bruitage('crachat', S.fx.crache); met(peau(C), BOUE); bouge(peau(C), [{ transform: 'none' }, { transform: 'scale(1.25,.7)' }, { transform: 'scale(.9,1.15)' }, { transform: 'none' }], 600); if (court) return pause(600);
    await parle(P(C).sale); await parle(P(A).rit);
    // la vengeance : il s'ébroue, et l'autre en prend aussi
    bouge(peau(C), Array.from({ length: 9 }, (_, i) => ({ transform: i % 8 ? `rotate(${i % 2 ? 13 : -13}deg)` : 'none' })), 800); S.fx.prout(); await vole(MOTTE, C, A, 600, 40); met(peau(A), BOUE); S.bruitage('crachat', S.fx.crache); await bouge(peau(A), [{ transform: 'none' }, { transform: 'scale(1.2,.75)' }, { transform: 'none' }], 500); await parle(P(A).sale);
  },
  /** « Milo a ri. » : un fou rire qui se communique. */
  async rire(A, _, court) {
    const tous = court ? [A] : [A, ...$$('.acteur', A.closest('.theatre') || A).filter((x) => x !== A)]; S.bruitage('rire', S.fx.fete);
    tous.forEach((x, k) => setTimeout(() => bouge(peau(x), Array.from({ length: 12 }, (_, i) => ({ transform: i % 11 ? `translateY(${i % 2 ? -14 : 4}px) rotate(${i % 4 < 2 ? 7 : -7}deg)` : 'none' })), court ? 700 : 1700), k * 500)); await pause(court ? 800 : 1300);
    if (!court) { await bouge(peau(A), [{ transform: 'none' }, { transform: 'rotate(360deg) translateX(20%)' }, { transform: 'rotate(720deg)' }], 1100); await parle(P(A).rit); }
  },
  /** « Rémi a avalé Milo. » : on le voit gigoter dans le ventre, puis il ressort. */
  async avaler(A, C, court) {
    const [x, y] = entre(C, A); S.bruitage('croque', S.fx.tap); bouge(peau(A), [{ transform: 'none' }, { transform: 'scale(1.3,1.25)' }, { transform: 'scale(1.1,.95)' }], 700); await bouge(peau(C), [{ transform: 'none' }, { transform: `translate(${x}px,${y}px) scale(.12) rotate(540deg)` }], 700); peau(C).style.opacity = 0;
    const v = met(peau(A), `<div class="ventre">${P(C).svg}</div>`); if (!court) { bouge(peau(A), [{ transform: 'scale(1.3,1)' }, { transform: 'scale(1.4,.9)' }, { transform: 'scale(1.25,1.08)' }, { transform: 'scale(1.35,1)' }], 1500); await parle(P(C).aie); }
    await pause(500); v.remove(); S.bruitage('rot', S.fx.prout); bouge(peau(A), [{ transform: 'scale(1.35,1)' }, { transform: 'scale(.85,1.2)' }, { transform: 'none' }], 500); peau(C).style.opacity = ''; await bouge(peau(C), [{ transform: `translate(${x}px,${y}px) scale(.12)` }, { transform: `translate(${x / 2}px,${y / 2 - 120}px) scale(.8) rotate(-300deg)` }, { transform: 'none' }], 800); if (!court) await parle(P(C).sale);
  },
  /** « Léa a lavé Milo. » : de la mousse partout, et il ressort tout gonflé. */
  async laver(A, C, court) {
    if (!court && !$('.boue', C)) { met(peau(C), BOUE); await pause(500); } bouge(peau(A), [{ transform: 'none' }, { transform: 'translateX(12%) rotate(8deg)' }, { transform: 'translateX(-6%)' }, { transform: 'none' }], 900);
    const m = met(peau(C), MOUSSE); S.fx.boing(); await bouge(peau(C), Array.from({ length: 9 }, (_, i) => ({ transform: i % 8 ? `rotate(${i % 2 ? 8 : -8}deg)` : 'none' })), court ? 600 : 1500); m.remove(); propre(C); S.fx.bien(); etoile(0);
    await bouge(peau(C), [{ transform: 'scale(.8)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1.18)' }, { transform: 'none' }], court ? 400 : 1200); if (!court) await parle(P(C).salut);
  },
};

/* ---------- les Zinzins : le même mot donne toujours la même bête ---------- */
const graine = (m) => { let h = 7; for (const c of m) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) / 16777216; }; };
const dedans = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const YEUX = [[[100, 40, 30]], [[62, 34, 18], [100, 20, 22], [138, 34, 18]], [[60, 44, 24], [146, 30, 13]], [[52, 20, 14], [84, 40, 14], [116, 40, 14], [148, 20, 14]]];
const JAMBES = ['<path d="M78 170v30l-14 8M78 200l12 8M122 170v30l-14 8M122 200l12 8" stroke="#ff8a3d" stroke-width="8" fill="none" stroke-linecap="round"/>', '<g fill="#2b1b3d"><circle cx="60" cy="190" r="18"/><circle cx="140" cy="190" r="18"/></g><g fill="#fff3dc"><circle cx="60" cy="190" r="7"/><circle cx="140" cy="190" r="7"/></g>', '<path d="M100 168q-26 8 0 16t0 16" fill="none" stroke="#2b1b3d" stroke-width="9" stroke-linecap="round"/><ellipse cx="100" cy="206" rx="40" ry="8" fill="#2b1b3d"/>'];
const TETES = ['<path d="M100 8q-34-40-6-46 6-20 24-6 24-2 14 22-2 22-32 30z" fill="#6cc84a" stroke="#2b1b3d" stroke-width="5"/>', '<path d="M70 6q30-60 60 0M52 10h96" fill="#ff5a3c" stroke="#2b1b3d" stroke-width="6" stroke-linecap="round"/>', '<path d="M100 6v-34" stroke="#2b1b3d" stroke-width="7"/><circle cx="100" cy="-38" r="15" fill="#ffc21a" stroke="#2b1b3d" stroke-width="5"/>', '<path d="M64 10l-10-38 24 18 12-30 14 30 14-30 10 30 24-16-10 36z" fill="#e8488a" stroke="#2b1b3d" stroke-width="5" stroke-linejoin="round"/>'];
export function zinzin(mot) {
  const de = graine(mot), S0 = sonsDe(mot), cons = S0.filter((s) => !VOY.includes(s)), prend = (t) => t[Math.floor(de() * t.length)], id = 'z' + mot.replace(/[^a-z]/g, 'x') + Math.floor(Math.random() * 1e6);
  // le haut d'une bête, le bas d'une autre, collés de travers
  const haut = dedans(bete(cons[0] || 's')).replace(/<text[^]*?<\/text>/g, ''), bas = dedans(bete(cons.at(-1) === cons[0] ? VOY.find((v) => S0.includes(v)) || 'a' : cons.at(-1)));
  const teinte = Math.floor(de() * 8) * 40 + 30, yeux = prend(YEUX);
  return `<svg class="bete zinzin" viewBox="-20 -60 240 280" role="img" aria-label="un Zinzin"><defs><clipPath id="${id}h"><rect x="-20" y="-60" width="240" height="152"/></clipPath><clipPath id="${id}b"><rect x="-20" y="88" width="240" height="120"/></clipPath></defs>${prend(JAMBES)}<g style="filter:hue-rotate(${teinte}deg) saturate(1.3)"><g clip-path="url(#${id}b)">${bas}</g><g clip-path="url(#${id}h)">${haut}</g></g><path d="M50 90l12 8 12-8 12 8 12-8 12 8 12-8 12 8 12-8" fill="none" stroke="#2b1b3d" stroke-width="5" stroke-linejoin="round"/><ellipse cx="100" cy="134" rx="42" ry="34" fill="#fff3dc" stroke="#2b1b3d" stroke-width="4"/><path d="M78 126q22 26 44 0" fill="none" stroke="#2b1b3d" stroke-width="6" stroke-linecap="round"/><path d="M94 135v12h12v-12" fill="#fff" stroke="#2b1b3d" stroke-width="3"/>${yeux.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="#2b1b3d"/>` + oeil(x, y, r)).join('')}${prend(TETES)}</svg>`;
}
export const BLABLA = ['Blibli bloub !', 'Zouip, zouip, zouip !', 'Gnagna gnouf !'];

/** La présentation : chacun entre, dit son nom, et sa lettre capitale s'écrit dessous. */
export async function presente(p, ecrit) {
  const s = $('.vedette'); s.innerHTML = acteur(p); $('.carte').innerHTML = ecrit(PERSOS[p].nom).svg; const A = $('.acteur', s); S.fx.boing(); bouge(peau(A), [{ transform: 'translateX(-90vw) rotate(-200deg)' }, { transform: 'none' }], 700);
  await pause(700); await dit(PERSOS[p].voici); anime(A, 'saute'); await parle(PERSOS[p].salut); await att(Promise.resolve());
}
