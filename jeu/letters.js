// letters.js — every script (print) letter as ordered strokes, the way an occupational
// therapist teaches them: one start point, one direction, as few pencil lifts as possible.
//
// Units: 1 = height of a small letter (x-height). x grows to the right, y grows upward.
//   y = 2   top line    ("le ciel")   tall letters and capitals reach it
//   y = 1   middle line ("l'herbe")   top of small letters
//   y = 0   base line   ("le sol")    every letter sits on it
//   y = -1  bottom line ("la terre")  tails of g j p q y go down here
//
// A glyph is written in a tiny path language, strokes separated by "|":
//   M x,y            move (start of a stroke)
//   L x,y            straight line
//   A cx,cy,rx,ry,a0,a1   arc of an ellipse, angles in degrees (0 = right, 90 = up);
//                    a1 > a0 turns counter-clockwise, a1 < a0 clockwise
//   Q cx,cy,x,y      quadratic curve
//   D x,y            a dot (a tap)
// A stroke that ends with "~" is a horizontal bar: left-handers may pull it right to left.

const G = {
  // ---------- lowercase: "les poteaux" (pull-down lines) ----------
  l: { w: 0.3, s: 'M0.15,2 L0.15,0' },
  i: { w: 0.3, s: 'M0.15,1 L0.15,0 | D0.15,1.5' },
  t: { w: 0.7, s: 'M0.35,1.75 L0.35,0 | M0,1 L0.7,1~' },
  u: { w: 0.9, s: 'M0,1 L0,0.45 A0.45,0.45,0.45,0.45,180,360 L0.9,1 L0.9,0' },
  j: { w: 0.75, s: 'M0.7,1 L0.7,-0.5 A0.35,-0.5,0.35,0.5,0,-160 | D0.7,1.5' },
  // ---------- lowercase: "les ballons" (start at 2 o'clock, turn left) ----------
  c: { w: 0.9, s: 'A0.5,0.5,0.5,0.5,40,320' },
  o: { w: 1.0, s: 'A0.5,0.5,0.5,0.5,30,390' },
  a: { w: 1.0, s: 'A0.5,0.5,0.5,0.5,30,360 L1,1 L1,0' },
  d: { w: 1.0, s: 'A0.5,0.5,0.5,0.5,30,360 L1,2 L1,0' },
  g: { w: 1.0, s: 'A0.5,0.5,0.5,0.5,30,360 L1,1 L1,-0.5 A0.5,-0.5,0.5,0.5,0,-160' },
  q: { w: 1.3, s: 'A0.5,0.5,0.5,0.5,30,360 L1,1 L1,-1 L1.3,-0.75' },
  e: { w: 1.0, s: 'M0.05,0.5 L1,0.5 A0.5,0.5,0.5,0.5,0,320' },
  s: { w: 0.85, s: 'A0.45,0.75,0.36,0.25,30,270 A0.45,0.25,0.36,0.25,90,-150' },
  f: { w: 1.0, s: 'A0.65,1.55,0.35,0.45,20,180 L0.3,0 | M0,1 L0.72,1~' },
  // ---------- lowercase: "les rebonds" (down, back up, bounce over) ----------
  r: { w: 0.8, s: 'M0,1 L0,0 L0,0.55 A0.45,0.55,0.45,0.45,180,40' },
  n: { w: 0.9, s: 'M0,1 L0,0 L0,0.55 A0.45,0.55,0.45,0.45,180,0 L0.9,0' },
  m: { w: 1.6, s: 'M0,1 L0,0 L0,0.6 A0.4,0.6,0.4,0.4,180,0 L0.8,0 L0.8,0.6 A1.2,0.6,0.4,0.4,180,0 L1.6,0' },
  h: { w: 0.9, s: 'M0,2 L0,0 L0,0.55 A0.45,0.55,0.45,0.45,180,0 L0.9,0' },
  b: { w: 1.0, s: 'M0,2 L0,0 L0,0.5 A0.5,0.5,0.5,0.5,180,-180' },
  p: { w: 1.0, s: 'M0,1 L0,-1 L0,0.5 A0.5,0.5,0.5,0.5,180,-180' },
  k: { w: 0.85, s: 'M0,2 L0,0 | M0.8,1 L0,0.45 L0.85,0' },
  // ---------- lowercase: "les glissades" (slides) ----------
  v: { w: 0.9, s: 'M0,1 L0.45,0 L0.9,1' },
  w: { w: 1.4, s: 'M0,1 L0.35,0 L0.7,1 L1.05,0 L1.4,1' },
  y: { w: 0.9, s: 'M0,1 L0.5,0 | M0.9,1 L0.1,-1' },
  x: { w: 0.85, s: 'M0,1 L0.85,0 | M0.85,1 L0,0' },
  z: { w: 0.85, s: 'M0,1 L0.85,1 L0,0 L0.85,0' },

  // ---------- capitals ----------
  A: { w: 1.5, s: 'M0.75,2 L0,0 | M0.75,2 L1.5,0 | M0.3,0.75 L1.2,0.75~' },
  B: { w: 1.1, s: 'M0,2 L0,0 | M0,2 L0.5,2 A0.5,1.5,0.5,0.5,90,-90 L0,1 L0.6,1 A0.6,0.5,0.5,0.5,90,-90 L0,0' },
  C: { w: 1.5, s: 'A0.8,1,0.8,1,45,315' },
  D: { w: 1.3, s: 'M0,2 L0,0 | M0,2 L0.3,2 A0.3,1,1,1,90,-90 L0,0' },
  E: { w: 1.0, s: 'M0,2 L0,0 | M0,2 L1,2~ | M0,1 L0.8,1~ | M0,0 L1,0~' },
  F: { w: 1.0, s: 'M0,2 L0,0 | M0,2 L1,2~ | M0,1 L0.8,1~' },
  G: { w: 1.6, s: 'A0.8,1,0.8,1,45,360 L0.9,1' },
  H: { w: 1.2, s: 'M0,2 L0,0 | M1.2,2 L1.2,0 | M0,1 L1.2,1~' },
  I: { w: 0.8, s: 'M0.4,2 L0.4,0 | M0,2 L0.8,2~ | M0,0 L0.8,0~' },
  J: { w: 0.9, s: 'M0.9,2 L0.9,0.45 A0.45,0.45,0.45,0.45,0,-180' },
  K: { w: 1.15, s: 'M0,2 L0,0 | M1.1,2 L0,0.9 L1.15,0' },
  L: { w: 1.0, s: 'M0,2 L0,0 L1,0' },
  M: { w: 1.6, s: 'M0,2 L0,0 | M0,2 L0.8,0 L1.6,2 L1.6,0' },
  N: { w: 1.2, s: 'M0,2 L0,0 | M0,2 L1.2,0 L1.2,2' },
  O: { w: 1.6, s: 'A0.8,1,0.8,1,60,420' },
  P: { w: 1.0, s: 'M0,2 L0,0 | M0,2 L0.5,2 A0.5,1.5,0.5,0.5,90,-90 L0,1' },
  Q: { w: 1.7, s: 'A0.8,1,0.8,1,60,420 | M1.0,0.55 L1.7,-0.15' },
  R: { w: 1.05, s: 'M0,2 L0,0 | M0,2 L0.5,2 A0.5,1.5,0.5,0.5,90,-90 L0,1 L1.05,0' },
  S: { w: 1.2, s: 'A0.6,1.5,0.55,0.5,35,270 A0.6,0.5,0.6,0.5,90,-145' },
  T: { w: 1.2, s: 'M0.6,2 L0.6,0 | M0,2 L1.2,2~' },
  U: { w: 1.2, s: 'M0,2 L0,0.6 A0.6,0.6,0.6,0.6,180,360 L1.2,2' },
  V: { w: 1.4, s: 'M0,2 L0.7,0 L1.4,2' },
  W: { w: 1.8, s: 'M0,2 L0.45,0 L0.9,2 L1.35,0 L1.8,2' },
  X: { w: 1.2, s: 'M0,2 L1.2,0 | M1.2,2 L0,0' },
  Y: { w: 1.2, s: 'M0,2 L0.6,1 | M1.2,2 L0.6,1 L0.6,0' },
  Z: { w: 1.2, s: 'M0,2 L1.2,2 L0,0 L1.2,0' },

  // ---------- digits ----------
  0: { w: 1.2, s: 'A0.6,1,0.6,1,60,420' },
  1: { w: 0.7, s: 'M0.1,1.5 L0.6,2 L0.6,0' },
  2: { w: 1.2, s: 'A0.6,1.45,0.55,0.55,160,-45 L0.05,0 L1.2,0' },
  3: { w: 1.1, s: 'A0.55,1.5,0.5,0.5,150,-90 A0.55,0.5,0.55,0.5,90,-150' },
  4: { w: 1.15, s: 'M0.15,2 L0.15,0.9 L1.15,0.9 | M0.9,2 L0.9,0' },
  5: { w: 1.15, s: 'M0.2,2 L0.2,1.1 A0.55,0.6,0.6,0.6,125,-150 | M0.2,2 L1.1,2~' },
  6: { w: 1.15, s: 'M0.95,1.95 Q0.15,1.5,0.05,0.55 A0.6,0.55,0.55,0.55,180,540' },
  7: { w: 1.2, s: 'M0,2 L1.2,2 L0.4,0' },
  8: { w: 1.15, s: 'A0.6,1.5,0.5,0.5,30,270 A0.6,0.5,0.55,0.5,90,-270 A0.6,1.5,0.5,0.5,270,390' },
  9: { w: 1.1, s: 'A0.55,1.45,0.55,0.55,30,360 L1.1,1.95 L1.1,0' },

  // ---------- punctuation ----------
  '.': { w: 0.3, s: 'D0.15,0.08' },
  ',': { w: 0.3, s: 'M0.2,0.15 L0.05,-0.35' },
  "'": { w: 0.25, s: 'M0.15,2 L0.1,1.55' },
  '!': { w: 0.3, s: 'M0.15,2 L0.15,0.6 | D0.15,0.08' },
  '?': { w: 1.0, s: 'A0.5,1.5,0.45,0.5,160,-90 L0.5,0.6 | D0.5,0.08' },
  '-': { w: 0.7, s: 'M0.05,0.6 L0.65,0.6~' },

  // ---------- the champion's basic moves (pre-writing strokes) ----------
  _poteau: { w: 0.6, s: 'M0.3,2 L0.3,0' },
  _barre: { w: 1.6, s: 'M0,1 L1.6,1~' },
  _ballon: { w: 1.6, s: 'A0.8,1,0.8,1,60,420' },
  _glisse: { w: 1.2, s: 'M0,2 L1.2,0' },
  _glisse2: { w: 1.2, s: 'M1.2,2 L0,0' },
  _zigzag: { w: 2.0, s: 'M0,2 L0.5,0 L1,2 L1.5,0 L2,2' },
  _rebond: { w: 2.0, s: 'M0,1.2 L0,0 L0,0.7 A0.5,0.7,0.5,0.5,180,0 L1,0 L1,0.7 A1.5,0.7,0.5,0.5,180,0 L2,0' },
  _crochet: { w: 0.9, s: 'M0.9,2 L0.9,-0.3 A0.45,-0.3,0.45,0.6,0,-170' },
  _coupe: { w: 1.4, s: 'M0,2 L0,0.7 A0.7,0.7,0.7,0.7,180,360 L1.4,2' },
  _croix: { w: 1.2, s: 'M0.6,2 L0.6,0 | M0,1 L1.2,1~' },
};

// accents are added on top of a base letter
const ACCENTS = {
  'é': ['e', 'acute'], 'è': ['e', 'grave'], 'ê': ['e', 'circ'], 'ë': ['e', 'trema'],
  'à': ['a', 'grave'], 'â': ['a', 'circ'], 'ù': ['u', 'grave'], 'û': ['u', 'circ'], 'ü': ['u', 'trema'],
  'î': ['i', 'circ'], 'ï': ['i', 'trema'], 'ô': ['o', 'circ'], 'ç': ['c', 'cedil'],
  'É': ['E', 'acute'], 'È': ['E', 'grave'], 'Ê': ['E', 'circ'], 'À': ['A', 'grave'], 'Ç': ['C', 'cedil'],
};

function accentStrokes(kind, cx, up) {
  const y = up ? 1 : 0; // capitals carry their accent one unit higher
  const f = (n) => +n.toFixed(3);
  switch (kind) {
    case 'acute': return [`M${f(cx + 0.2)},${1.75 + y} L${f(cx - 0.1)},${1.3 + y}`];
    case 'grave': return [`M${f(cx - 0.2)},${1.75 + y} L${f(cx + 0.1)},${1.3 + y}`];
    case 'circ': return [`M${f(cx - 0.3)},${1.3 + y} L${f(cx)},${1.7 + y} L${f(cx + 0.3)},${1.3 + y}`];
    case 'trema': return [`D${f(cx - 0.22)},${1.5 + y}`, `D${f(cx + 0.22)},${1.5 + y}`];
    case 'cedil': return [`M${f(cx)},0 Q${f(cx + 0.4)},-0.45,${f(cx - 0.25)},-0.5`];
  }
  return [];
}

const STEP = 0.03; // sampling step along a stroke, in letter units

function parseStroke(src) {
  let text = src.trim();
  const bar = text.endsWith('~');
  if (bar) text = text.slice(0, -1).trim();
  const cmds = text.split(/\s+/).map((tok) => ({ c: tok[0], n: tok.slice(1).split(',').map(Number) }));
  if (cmds[0].c === 'D') return { dot: true, bar: false, pts: [{ x: cmds[0].n[0], y: cmds[0].n[1] }], len: 0, corners: [] };
  const pts = [];
  const corners = []; // indexes where the pencil changes direction sharply
  let cur = null;
  const push = (x, y) => {
    const last = pts[pts.length - 1];
    if (!last || Math.hypot(last.x - x, last.y - y) > 1e-6) pts.push({ x, y });
  };
  const lineTo = (x, y) => {
    if (!cur) { cur = { x, y }; push(x, y); return; }
    const d = Math.hypot(x - cur.x, y - cur.y);
    const n = Math.max(1, Math.round(d / STEP));
    for (let k = 1; k <= n; k++) push(cur.x + ((x - cur.x) * k) / n, cur.y + ((y - cur.y) * k) / n);
    cur = { x, y };
  };
  for (const { c, n } of cmds) {
    if (c === 'M') { cur = { x: n[0], y: n[1] }; push(cur.x, cur.y); }
    else if (c === 'L') { if (pts.length > 1) corners.push(pts.length - 1); lineTo(n[0], n[1]); }
    else if (c === 'A') {
      const [cx, cy, rx, ry, a0, a1] = n;
      const rad = (d) => (d * Math.PI) / 180;
      const sx = cx + rx * Math.cos(rad(a0)), sy = cy + ry * Math.sin(rad(a0));
      if (!cur) { cur = { x: sx, y: sy }; push(sx, sy); }
      else if (Math.hypot(cur.x - sx, cur.y - sy) > 0.02) lineTo(sx, sy);
      const arcLen = Math.abs(rad(a1 - a0)) * (rx + ry) / 2;
      const steps = Math.max(2, Math.round(arcLen / STEP));
      for (let k = 1; k <= steps; k++) {
        const a = rad(a0 + ((a1 - a0) * k) / steps);
        push(cx + rx * Math.cos(a), cy + ry * Math.sin(a));
      }
      cur = { ...pts[pts.length - 1] };
    } else if (c === 'Q') {
      const [qx, qy, x, y] = n;
      const p0 = { ...cur };
      const approx = Math.hypot(qx - p0.x, qy - p0.y) + Math.hypot(x - qx, y - qy);
      const steps = Math.max(2, Math.round(approx / STEP));
      for (let k = 1; k <= steps; k++) {
        const t = k / steps, u = 1 - t;
        push(u * u * p0.x + 2 * u * t * qx + t * t * x, u * u * p0.y + 2 * u * t * qy + t * t * y);
      }
      cur = { x, y };
    }
  }
  const cum = [0];
  for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y));
  return { dot: false, bar, pts, cum, len: cum[cum.length - 1], corners };
}

const cache = new Map();

/** Does the game know how to write this character? */
export function hasGlyph(ch) {
  return ch === ' ' || ch in G || ch in ACCENTS;
}

/** A glyph ready to trace: { ch, w, strokes:[{pts,cum,len,dot,bar}], top, bottom } */
export function glyph(ch) {
  if (cache.has(ch)) return cache.get(ch);
  let def = G[ch];
  let srcs;
  if (def) srcs = def.s.split('|');
  else if (ACCENTS[ch]) {
    const [base, kind] = ACCENTS[ch];
    def = G[base];
    srcs = def.s.split('|');
    const up = base === base.toUpperCase() && base !== base.toLowerCase();
    if (base === 'i') srcs = srcs.slice(0, 1); // the accent replaces the dot
    const cx = base === 'i' ? 0.15 : base === 'A' ? 0.75 : base === 'C' ? 0.85 : base === 'E' ? 0.5 : def.w / 2;
    srcs = srcs.concat(accentStrokes(kind, cx, up));
  } else return null;
  const strokes = srcs.map(parseStroke);
  let top = -9, bottom = 9, left = 9, right = -9;
  for (const s of strokes) for (const p of s.pts) {
    top = Math.max(top, p.y); bottom = Math.min(bottom, p.y);
    left = Math.min(left, p.x); right = Math.max(right, p.x);
  }
  const g = { ch, w: def.w, strokes, top, bottom, left, right, len: strokes.reduce((a, s) => a + s.len, 0) };
  cache.set(ch, g);
  return g;
}

/** Which zone a glyph lives in: 'ciel' (tall), 'terre' (tail) or 'herbe' (small). */
export function zoneOf(ch) {
  const g = glyph(ch);
  if (!g) return 'herbe';
  if (g.bottom < -0.3) return 'terre';
  if (g.top > 1.2) return 'ciel';
  return 'herbe';
}

export const LETTER_GAP = 0.42; // white space between two letters
export const WORD_GAP = 1.0;    // "one ball" between two words

/** Lay a text (or a list of glyph names) out on the base line. Returns { slots:[{ch,x,w,glyph}], width }. Unknown characters are skipped. */
export function layout(text, gap = LETTER_GAP) {
  const slots = [], gaps = [];
  let x = 0;
  let first = true;
  const seq = Array.isArray(text) ? text : [...text.replace(/[’‘]/g, "'")];
  for (const ch of seq) {
    if (ch === ' ') { if (!first) gaps.push(x + WORD_GAP / 2); x += WORD_GAP - gap; continue; }
    const g = glyph(ch);
    if (!g) continue;
    if (!first) x += gap;
    slots.push({ ch, x, w: g.w, glyph: g });
    x += g.w;
    first = false;
  }
  return { slots, width: x, gaps };
}

export const LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('');
export const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const DIGITS = '0123456789'.split('');
export const MOVES = ['_poteau', '_barre', '_ballon', '_glisse', '_glisse2', '_zigzag', '_rebond', '_crochet', '_coupe', '_croix'];
export { STEP };
