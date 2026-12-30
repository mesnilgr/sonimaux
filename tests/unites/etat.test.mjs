import test from 'node:test'; import assert from 'node:assert/strict';
import { convertir, lire, neuf, CLE, ANCIENNE } from '../../jeu/etat.js';
const boite = (d = {}) => ({ d, getItem: (k) => d[k] ?? null, setItem(k, v) { d[k] = v; } });
const V1 = { pas: 14, eu: ['a', 's', 'sa', 'i', 'si', 'l', 'la', 'li', 'm', 'ma'], st: { a: [5, 1, 3], sa: [2, 2, 0] }, etoiles: 31, chap: 2, tete: { a: 1 }, mus: false };
test('une partie en cours est reprise entière', () => {
  const b = boite({ [ANCIENNE]: JSON.stringify(V1) }), p = lire(b).profils[0];
  for (const k of ['pas', 'eu', 'etoiles', 'chap', 'tete', 'mus']) assert.deepEqual(p[k], V1[k], k);
  assert.deepEqual(p.fiches['son:a'], { ok: 5, rate: 1, suite: 3, dern: [1, 1, 1], jours: [], boite: 2, du: '', conf: {}, aide: 0 }); assert.equal(p.fiches['syl:sa'].rate, 2);
  assert.equal(b.d[ANCIENNE], JSON.stringify(V1), 'l’ancienne partie reste en place');
});
test('la conversion n’a lieu qu’une fois', () => { const t = convertir(V1); t.profils[0].pas = 20; assert.equal(lire(boite({ [ANCIENNE]: JSON.stringify(V1), [CLE]: JSON.stringify(t) })).profils[0].pas, 20); });
test('une partie abîmée n’empêche pas de jouer', () => {
  for (const x of ['{', '"x"', '[]', '7']) assert.deepEqual(lire(boite({ [ANCIENNE]: x })).profils[0], neuf(), x);
  const b = boite({ [CLE]: '{casse', [ANCIENNE]: JSON.stringify(V1) }); assert.equal(lire(b).profils[0].pas, 14); assert.equal(b.d[CLE + '.abime'], '{casse');
  assert.equal(convertir({ pas: 'x', eu: 'non', st: { a: 3 } }).profils[0].pas, 0);
});
