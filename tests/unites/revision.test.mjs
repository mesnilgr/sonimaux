import test from 'node:test'; import assert from 'node:assert/strict';
import { REGLES, DUREES, plus, repondre, vierge, su, etat, serie, dur, leurres, combien, nouvelleSeance, prochain, sansNeuf, plusSur, enRetard, acquis, perdu, sautee, dort } from '../../jeu/revision.js';
import { PARCOURS, MONDES, voisins, enCommun } from '../../jeu/contenu.js';
let g = 1; const alea = () => { g = (g * 1664525 + 1013904223) % 4294967296; return g / 4294967296; }; // un hasard qui se rejoue à l'identique
const J0 = '2027-01-04';
/* ---------- l'enfant virtuel : reussit(q, cartes, avec) rend ce qu'il choisit ---------- */
function vie({ P = PARCOURS, jours = 30, choisit, parJour = 1, duree = 10, lent = 1, arret = () => false, saute = () => false, depart }) {
  const E = { pas: 0, eu: [], fiches: {}, ...(depart || {}) }, seances = [], questions = [], F = (q) => E.fiches[q];
  for (let t = 0; t < jours; t++) { if (saute(t)) continue; const jour = plus(J0, t); for (let n = 0; n < parJour; n++) {
    const s = nouvelleSeance(jour), sons = () => E.eu.filter((q) => P.some((p) => p[0] === 'lettre' && p[1] === q)), sylOu = (q) => P.some((p) => p[0] === 'syl' && p[1] === q);
    const demande = (q, m = 4) => { const lettre = sons().includes(q), pool = lettre ? sons() : E.eu.filter(sylOu), L = leurres(q, pool.length > 2 ? pool : [...pool, ...'xyz'], combien(sons().length) - 1, { fiche: F(q), voisins, commun: enCommun, alea }), c = choisit(q, [q, ...L], t); questions.push({ t, q, cartes: [q, ...L], c }); E.fiches[q] = repondre(F(q), { bien: c === q, avec: c === q ? '' : c, jour, cartes: L.length + 1 }); s.total++; s.justes += c === q; s.min += .15 * lent * m / 4; return c === q; };
    let fin = false, garde = 0;
    while (!fin && garde++ < 200) {
      const x = prochain({ P, pas: E.pas, vus: E.eu, sons: sons(), revisables: E.eu.filter((q) => q.length < 3), mots: E.eu.filter((q) => q.length > 2), fiches: F, s, jour, duree, creux: sansNeuf(seances) }); assert.ok(x, 'toujours une suite');
      if (x.k === 'dodo') { const q = plusSur(E.eu.filter((y) => y.length < 3), F); s.dernier = q; s.min += .5 * lent; fin = true; break; }
      s.facile = false; const avant = s.min;
      if (x.k === 'lettre') { E.eu.push(x.v); s.nouveau.push(x.v); E.fiches[x.v] = repondre(F(x.v), { bien: choisit(x.v, [x.v, 'x', 'y', 'z'], t) === x.v, jour }); }
      if (x.k === 'syl' || x.k === 'mot') E.eu.push(x.v);
      if (x.k === 'jeu') { let suite = 0; for (const q of serie(E.eu.filter((y) => y.length < 3), F, x.v, jour, alea)) { suite = demande(q) ? 0 : suite + 1; if (suite >= REGLES.seance.rates) { s.facile = true; break; } if (s.min >= duree - .3) break; } }
      else s.min += DUREES[x.k] * lent;
      if (x.pas !== undefined) E.pas = x.pas + 1; s.faits.push(x.k); assert.ok(s.min > avant, x.k); if (arret(E)) return { E, seances: [...seances, s], questions, fini: t };
    }
    seances.push(s);
  } } return { E, seances, questions, fini: -1 };
}
const juste = (p) => (q, C) => (alea() < p ? q : C[1 + Math.floor(alea() * (C.length - 1))]), hasard = (q, C) => C[Math.floor(alea() * C.length)];
test('celui qui sait tout finit le monde 1 en deux séances au plus', () => {
  // le premier jour l'a dispensé de tout ce qu'il a montré
  const S = PARCOURS.filter((p) => p[0] === 'lettre').map((p) => p[1]), Y = PARCOURS.filter((p) => p[0] === 'syl').map((p) => p[1]), M = ['ami', 'lama', 'solo'], tous = [...acquis(S, S.map(() => true), REGLES.premier), ...acquis(Y, Array(6).fill(true), REGLES.premier), ...acquis(M, M.map(() => true), { bons: 3, suite: 9 })];
  assert.equal(tous.length, 18); const r = vie({ jours: 2, choisit: juste(1), depart: { eu: tous, fiches: Object.fromEntries(tous.map((q) => [q, sautee(J0)])) }, arret: (E) => E.pas >= PARCOURS.length }); assert.ok(r.fini >= 0, `place ${r.E.pas} sur ${PARCOURS.length}`);
});
test('celui qui répond au hasard n’obtient presque jamais un son « su » à tort', () => {
  let faux = 0; for (let i = 0; i < 1000; i++) { const r = vie({ choisit: hasard }); if (r.E.eu.some((q) => su(r.E.fiches[q]) || (r.E.fiches[q] || {}).solide)) faux++; }
  console.log(`# hasard : ${faux} enfants sur 1000 avec au moins un « su » à tort en 30 jours`); assert.ok(faux < 50, `${faux} sur 1000`);
});
const P5 = MONDES.flatMap((m) => m.sons.filter((x) => x !== 'e muet').flatMap((x) => [['lettre', x], ['jeu', 5]]));
test('celui qui confond m et n les revoit ensemble dans les trois séances suivantes', () => {
  const r = vie({ P: P5, jours: 60, choisit: (q, C) => ('mn'.includes(q) && C.includes(q === 'm' ? 'n' : 'm') && alea() < .6 ? (q === 'm' ? 'n' : 'm') : q) });
  const err = r.questions.find((x) => x.c !== x.q); assert.ok(err, 'il a fini par les confondre'); const jours = [1, 2, 3].map((d) => r.questions.some((x) => x.t === err.t + d && 'mn'.includes(x.q) && x.cartes.includes('m') && x.cartes.includes('n'))); assert.deepEqual(jours, [true, true, true]);
});
test('un enfant qui réussit neuf fois sur dix avance, un son par séance au plus', () => {
  const r = vie({ choisit: juste(.9) }); assert.equal(r.E.eu.filter((q) => q.length === 1).length, 6); r.seances.forEach((s, i) => assert.ok(s.nouveau.length <= (i ? 1 : 3), `séance ${i + 1} : ${s.nouveau}`));
  console.log('# sons nouveaux par séance :', r.seances.slice(0, 8).map((s) => s.nouveau.join('') || '-').join(' ')); assert.ok(r.E.eu.filter((q) => (r.E.fiches[q] || {}).solide).length >= 4);
});
test('un enfant qui réussit sept fois sur dix ne piétine pas', () => { let n = 0; for (let i = 0; i < 100; i++) n += vie({ choisit: juste(.7) }).E.eu.filter((q) => q.length === 1).length === 6; assert.ok(n >= 90, `${n} sur 100 ont rencontré les six sons en trente jours`); });
test('une séance de dix minutes s’arrête entre 8 et 12, et une de cinq ou quinze suit son réglage', () => {
  for (const [duree, a, b] of [[10, 8, 12], [5, 3.5, 7], [15, 13, 17]]) for (const lent of [.8, 1, 1.35]) for (const p of [.35, .7, 1]) { const r = vie({ jours: 12, choisit: juste(p), duree, lent }); r.seances.forEach((s, i) => assert.ok(s.min >= a && s.min <= b && s.dernier, `durée ${duree}, lenteur ${lent}, réussite ${p}, séance ${i + 1} : ${s.min.toFixed(1)} min`)); }
});
test('aucun jour sauté ne fait perdre un palier', () => {
  let f = vierge(); for (const t of [0, 1, 4]) f = repondre(f, { bien: true, jour: plus(J0, t) }); assert.equal(f.boite, 3); assert.equal(f.du, plus(J0, 11));
  const tard = repondre(f, { bien: true, jour: plus(J0, 90) }); assert.equal(tard.boite, 4); assert.equal(tard.du, plus(J0, 111)); assert.equal(f.boite, 3, 'le temps seul ne change rien');
});
test('paliers : un par jour au plus, deux perdus sur un raté, délais 1, 3, 7, 21, 60', () => {
  let f = vierge(); for (let i = 0; i < 6; i++) f = repondre(f, { bien: true, jour: J0 }); assert.equal(f.boite, 1); assert.equal(f.du, plus(J0, 1));
  let j = J0; const vus = []; f = vierge(); for (let i = 0; i < 5; i++) { f = repondre(f, { bien: true, jour: j }); vus.push(Math.round((Date.parse(f.du) - Date.parse(j)) / 864e5)); j = f.du; } assert.deepEqual(vus, [1, 3, 7, 21, 60]);
  f = repondre(f, { bien: false, jour: j, avec: 'n' }); assert.equal(f.boite, 3); assert.equal(f.conf.n, 1); assert.ok(enRetard(f, j));
});
test('« su », puis « à revoir » après deux ratés, et le jeu à deux choix ne compte pas', () => {
  let f = vierge(); for (let i = 0; i < 10; i++) f = repondre(f, { bien: true, jour: J0 }); assert.ok(!su(f), 'un seul jour ne suffit pas'); f = repondre(f, { bien: true, jour: plus(J0, 1) }); assert.equal(etat(f), 'solide');
  f = repondre(f, { bien: false, jour: plus(J0, 2) }); assert.equal(etat(f), 'solide'); f = repondre(f, { bien: false, jour: plus(J0, 2) }); assert.equal(etat(f), 'revoir');
  let d = vierge(); for (let i = 0; i < 20; i++) d = repondre(d, { bien: true, jour: plus(J0, i), cartes: 2 }); assert.ok(!su(d)); assert.ok(d.boite > 0); assert.equal(repondre(vierge(), { bien: true, aide: true, jour: J0 }).ok, 0, 'une réponse aidée n’est pas une réussite');
});
test('jamais deux difficiles de suite quand un facile existe', () => {
  const facile = { ...vierge(), suite: 5, boite: 3, dern: [1, 1, 1, 1, 1], du: plus(J0, 3) }, F = (q) => ('abcd'.includes(q) ? { ...vierge(), dern: [0, 1, 0], du: J0 } : facile);
  for (let k = 0; k < 50; k++) { const s = serie([...'abcdefgh'], F, 8, J0, alea); s.slice(1).forEach((q, i) => assert.ok(!(dur(F(q)) && dur(F(s[i]))), s.join(''))); assert.equal(s[0] < 'e', true); }
});
test('les mauvaises cartes : la confusion de l’enfant, puis les voisins', () => { const pool = [...'aioslmnfv']; assert.equal(leurres('m', pool, 3, { fiche: { conf: { s: 2 } }, voisins, alea })[0], 's'); assert.equal(leurres('m', pool, 3, { voisins, alea })[0], 'n'); });
test('le premier jour', () => {
  const S = [...'asilmo'], R = REGLES.premier; assert.ok(perdu([false, false], 6, 5)); assert.ok(!perdu([false], 6, 5)); assert.deepEqual(acquis(S, [false, false], R), []); assert.deepEqual(acquis(S, [true, true, true, false, false], R), ['a', 's', 'i']); assert.deepEqual(acquis(S, [true, true, false, true, true, true], R), ['a', 's', 'l', 'm', 'o']); assert.equal(sautee(J0).du, plus(J0, 3));
});
test('l’île dort jusqu’à la prochaine séance', () => {
  const h = 1e12, S = [{ jour: J0, fini: h }], x = (o) => dort({ seances: S, jour: J0, heure: h + 6e4, ...o }); assert.ok(x({})); assert.ok(!x({ parJour: 0 })); assert.ok(x({ parJour: 2 })); assert.ok(!x({ parJour: 2, heure: h + 3 * 36e5 })); assert.ok(!x({ jour: plus(J0, 1) })); assert.ok(!x({ reveil: h + 5 }));
});
