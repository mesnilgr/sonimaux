// gags.js — tout ce qui fait rire : le monstre Gobe-Tout, les chapeaux, le coffre, les surprises des buissons, la bave du lama
const enc = '#2b1b3d';
const oeil = (x, y, R) => `<g class="oeil"><circle cx="${x}" cy="${y}" r="${R}" fill="#fff"/><circle cx="${x + 2}" cy="${y + 2}" r="${R * .5}" fill="${enc}"/><circle cx="${x + R * .35}" cy="${y - R * .2}" r="${R * .18}" fill="#fff"/></g>`;
/** Gobe-Tout : sa bouche est le bouton « réécouter ». */
export const GOBE = `<svg class="monstre" viewBox="0 0 320 270" aria-hidden="true"><path d="M70 60L44 8l54 30zM250 60l26-52-54 30z" fill="#ffc21a" stroke="${enc}" stroke-width="5" stroke-linejoin="round"/>
<path class="bras" d="M44 150Q4 140 12 96M276 150q40-10 32-54" fill="none" stroke="#c2336a" stroke-width="22" stroke-linecap="round"/>
<g class="corps"><path d="M160 24c84 0 128 52 128 122 0 76-54 112-128 112S32 222 32 146C32 76 76 24 160 24z" fill="#e8488a"/><path d="M32 146c0 76 54 112 128 112 22 0 42-3 60-9-92-2-158-52-164-158-16 14-24 32-24 55z" fill="#c2336a"/><circle cx="246" cy="196" r="13" fill="#ffb1cf"/><circle cx="222" cy="226" r="8" fill="#ffb1cf"/><circle cx="66" cy="112" r="9" fill="#ffb1cf"/></g>
${oeil(118, 74, 24)}${oeil(166, 62, 28)}${oeil(212, 78, 21)}
<g class="gueule"><path d="M76 122q84 34 168 0c10 76-30 112-84 112s-94-36-84-112z" fill="#5a1638" stroke="${enc}" stroke-width="5"/><path d="M112 208q48-34 96 0-20 24-48 24t-48-24z" fill="#ff7d9c"/><path d="M92 128l12 24 14-18zM138 138l12 24 13-23zM184 137l12 23 12-26zM220 131l8 20 10-26z" fill="#fff"/></g></svg>`;

export const CHAPEAUX = [
  // une couronne, un chapeau de pirate, un chapeau de fête, un caleçon ; le point 0,0 est le haut de la tête
  '<path d="M-40 6l-8-46 24 20 24-32 24 32 24-20-8 46z" fill="#ffc21a" stroke="#2b1b3d" stroke-width="4" stroke-linejoin="round"/><circle cx="0" cy="-10" r="6" fill="#ff5a3c"/><circle cx="-24" cy="-6" r="4" fill="#19b5b0"/><circle cx="24" cy="-6" r="4" fill="#19b5b0"/>',
  '<path d="M-62 6q10-20 24-16 4-40 38-40t38 40q14-4 24 16-62 18-124 0z" fill="#2b1b3d" stroke="#fff3dc" stroke-width="4" stroke-linejoin="round"/><circle cx="0" cy="-24" r="10" fill="#fff3dc"/><circle cx="-4" cy="-25" r="2.6" fill="#2b1b3d"/><circle cx="4" cy="-25" r="2.6" fill="#2b1b3d"/><path d="M-14-10l28-5M-14-15l28 5" stroke="#fff3dc" stroke-width="4" stroke-linecap="round"/>',
  '<path d="M-30 6L0-68 30 6q-30 10-60 0z" fill="#19b5b0" stroke="#2b1b3d" stroke-width="4" stroke-linejoin="round"/><path d="M-22-14q22 8 40-6M-12-40q12 4 22-4" stroke="#ffc21a" stroke-width="7" fill="none"/><circle cx="0" cy="-70" r="11" fill="#ff5a3c"/>',
  '<path d="M-46-32h92l8 40-38 8-16-20-16 20-38-8z" fill="#fff" stroke="#2b1b3d" stroke-width="4" stroke-linejoin="round"/><path d="M-46-32h92l2 10h-96z" fill="#ff5a3c" stroke="#2b1b3d" stroke-width="4"/><g fill="#ff7f9c"><circle cx="-28" cy="-8" r="6"/><circle cx="0" cy="-12" r="6"/><circle cx="28" cy="-8" r="6"/><circle cx="-38" cy="4" r="4"/><circle cx="40" cy="4" r="4"/></g>',
  // une poêle avec son œuf au plat
  '<path d="M34-14l58-20" stroke="#7a4a24" stroke-width="12" stroke-linecap="round"/><ellipse cx="0" cy="-8" rx="46" ry="17" fill="#3a2350" stroke="#2b1b3d" stroke-width="4"/><path d="M-34-14c2-16 20-10 30-16s34-4 34 10-14 12-26 12-40 8-38-6z" fill="#fff" stroke="#2b1b3d" stroke-width="3"/><ellipse cx="0" cy="-20" rx="13" ry="10" fill="#ffc21a"/>',
];
const HAUT = { a: 48, i: 30, o: 28, s: 28, l: 36, m: 18 }; // le sommet du crâne de chaque créature
/** Pose un chapeau sur un dessin de créature. */
export const coiffe = (svg, l, n) => CHAPEAUX[n] ? svg.replace(/<\/svg>$/, `<g class="chapeau" transform="translate(100 ${HAUT[l] || 30}) rotate(-7)">${CHAPEAUX[n]}</g></svg>`) : svg;
export const chapeau = (n) => `<svg class="gros-chapeau" viewBox="-75 -90 150 120" aria-hidden="true">${CHAPEAUX[n]}</svg>`;

const BONNET = '<path d="M-42 8Q-38-34 0-38 30-40 52-14 66 2 78 22 58 20 46 6 44 8 42 8 0 20-42 8z" fill="#5b93d6" stroke="#2b1b3d" stroke-width="4" stroke-linejoin="round"/><path d="M-30-10q26-14 56-8M-16-26q18-8 34-4" stroke="#fff3dc" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="80" cy="26" r="11" fill="#fff" stroke="#2b1b3d" stroke-width="4"/><path d="M-46 8q46 16 92 0" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round"/>';
export const bonnet = (svg, l) => svg.replace(/<\/svg>$/, `<g class="chapeau" transform="translate(100 ${HAUT[l] || 30}) rotate(-7)">${BONNET}</g></svg>`);

export const COFFRE = `<svg class="coffre" viewBox="0 0 240 200" role="img" aria-label="un coffre"><path d="M26 96h188v82q0 12-12 12H38q-12 0-12-12z" fill="#a5642c" stroke="${enc}" stroke-width="6"/><path d="M60 98v90M180 98v90" stroke="#ffc21a" stroke-width="14"/><g class="couvercle"><path d="M20 98q0-70 60-70h80q60 0 60 70z" fill="#c67c39" stroke="${enc}" stroke-width="6"/><path d="M60 34v62M180 34v62" stroke="#ffc21a" stroke-width="14"/></g><g class="serrure"><rect x="98" y="82" width="44" height="48" rx="10" fill="#ffc21a" stroke="${enc}" stroke-width="6"/><circle cx="120" cy="102" r="7" fill="${enc}"/><path d="M120 104v14" stroke="${enc}" stroke-width="6" stroke-linecap="round"/></g></svg>`;

export const SURPRISES = [
  { dit: 'Hé ! Une chaussette ?', svg: `<svg viewBox="0 0 120 120"><path d="M34 8h40v52l28 22q12 12 0 24-14 10-30 0L34 78z" fill="#5b93d6" stroke="${enc}" stroke-width="5" stroke-linejoin="round"/><path d="M34 22h40M34 38h40" stroke="#fff" stroke-width="8"/><path d="M84 6q8-8 0-14M96 14q10-6 4-16" stroke="#6cc84a" stroke-width="5" fill="none" stroke-linecap="round"/></svg>` },
  { dit: 'Beurk, un vieux caleçon !', svg: `<svg viewBox="-60 -44 120 76">${CHAPEAUX[3]}</svg>` },
  { dit: 'Un canard ? Mais qu’est-ce que tu fais là ?', bruit: 'canard', svg: `<svg viewBox="0 0 130 120"><path d="M14 70q10 40 52 40 46 0 50-44 0-12-10-6-12 10-30 4 12-12 8-30-6-22-28-20-20 2-22 22 0 14 8 22-18 0-28 12z" fill="#ffc21a" stroke="${enc}" stroke-width="5" stroke-linejoin="round"/><path d="M36 38L8 44l28 10z" fill="#ff5a3c" stroke="${enc}" stroke-width="4" stroke-linejoin="round"/>${oeil(52, 34, 8)}</svg>` },
];
const tache = (x, y, k, r) => `<button class="tache" aria-label="bave" style="left:${x}%;top:${y}%;--k:${k};--r:${r}deg"><svg viewBox="0 0 200 220"><path d="M100 14c30-10 30 22 54 20 30-2 34 34 22 50-10 14 14 30 2 50-10 18-32 8-38 26-4 14 4 44-8 48s-12-26-20-40c-6-10-14-4-18 8-4 14-14 20-18 6-4-16 0-26-16-30-22-6-46-10-42-40 2-16 14-22 10-40-4-24 12-38 34-34 18 4 20-18 38-24z" fill="#b9e36a" stroke="#7fae2f" stroke-width="5"/><ellipse cx="74" cy="66" rx="16" ry="9" fill="#e9ffc0" transform="rotate(-24 74 66)"/><circle cx="128" cy="96" r="8" fill="#e9ffc0"/></svg></button>`;
export const BAVE = `<div id="bave">${tache(4, 8, 1, 10)}${tache(52, 2, 1.15, -30)}${tache(28, 38, 1.3, 60)}${tache(62, 52, .95, 140)}${tache(2, 60, .9, -80)}</div>`;
export const BOUM = '<svg class="boum" viewBox="0 0 200 200" aria-hidden="true"><path d="M100 4l18 44 42-26-14 48 50 4-42 28 34 38-50-6 4 52-38-34-28 42-8-50-48 18 22-46L0 106l44-24L18 40l50 10z" fill="#ffc21a" stroke="#ff5a3c" stroke-width="7" stroke-linejoin="round"/><path d="M100 48l10 26 26-10-10 28 28 8-26 14 12 24-28-8-10 28-14-26-26 10 10-26-26-14 28-8-8-28 26 10z" fill="#fff"/></svg>';
