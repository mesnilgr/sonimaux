import test from 'node:test'; import assert from 'node:assert/strict';
import { conseil, resume, confusions, GENERALES } from '../../jeu/parents/conseils.js';
import { FICHES, pourquoi } from '../../jeu/parents/sons-parents.js';
import { neuf } from '../../jeu/etat.js'; import { vierge } from '../../jeu/revision.js'; import { MONDES } from '../../jeu/contenu.js';
const J = '2027-01-10', f = (o = {}) => ({ ...vierge(), dern: Array(10).fill(1), ok: 10, ...o }), S = (o = {}) => ({ jour: J, min: 9.4, nouveau: [], justes: 20, total: 24, gags: [], ...o });
const p = (o = {}) => ({ ...neuf(), ...o });
const bien = { eu: ['a', 's', 'sa', 'si'], fiches: { 'son:a': f(), 'son:s': f(), 'syl:sa': f(), 'syl:si': f() }, seances: [S({ jour: '2027-01-09' })] };
test('un enfant sans donnée reçoit la première règle', () => { const c = conseil(neuf(), J); assert.equal(c.cas, 'debut'); assert.match(c.phrase, /dix minutes/); assert.match(resume(neuf()), /^Votre enfant n’a pas encore/); });
test('une confusion qui revient trois fois', () => { const q = p({ ...bien, eu: [...bien.eu, 'l', 'm'], fiches: { ...bien.fiches, 'son:l': f({ conf: { m: 2 } }), 'son:m': f({ conf: { l: 1 } }) } }); assert.equal(conseil(q, J).cas, 'confusion'); assert.deepEqual(confusions(q)[0].n, 3); assert.match(conseil({ ...q, genre: 'elle' }, J).phrase, /^Elle confond « l » et « m »/); assert.match(conseil({ ...q, nom: 'Zoé' }, J).phrase, /^Zoé confond/);
  const passee = p({ ...q, fiches: { ...q.fiches, 'son:l': f({ conf: { m: 2 }, solide: J }), 'son:m': f({ conf: { l: 1 }, solide: J }) } }); assert.notEqual(conseil(passee, J).cas, 'confusion', 'une confusion dépassée ne revient plus'); });
test('des sons connus, des syllabes fragiles', () => { const x = { dern: [1, 0, 0, 1, 0] }; const c = conseil(p({ ...bien, fiches: { ...bien.fiches, 'syl:sa': f(x), 'syl:si': f(x) } }), J); assert.equal(c.cas, 'syllabes'); assert.match(c.texte, /sssaaa/); });
test('sept jours sans séance', () => { assert.equal(conseil(p({ ...bien, seances: [S({ jour: '2027-01-03', nouveau: ['a'] })] }), J).cas, 'pause'); assert.notEqual(conseil(p({ ...bien, seances: [S({ jour: '2027-01-04' })] }), J).cas, 'pause'); });
test('un nouveau son aujourd’hui', () => { const c = conseil(p({ ...bien, seances: [S({ nouveau: ['s'] })] }), J); assert.equal(c.cas, 'nouveau'); assert.match(c.phrase, /son du jour est « s »/); assert.equal(c.texte, FICHES.s.jeu); });
test('cinq mots lus', () => { const m = Object.fromEntries(['ami', 'lama', 'solo', 'salami', 'sol'].map((x) => ['mot:' + x, f()])); const q = p({ ...bien, fiches: { ...bien.fiches, ...m } }); assert.equal(conseil(q, J).cas, 'mots'); assert.match(resume(q), /5 mots lus sans aide/); });
test('tout va bien', () => { const c = conseil(p(bien), J); assert.equal(c.cas, 'bien'); assert.match(c.texte, /histoire/); });
test('chaque son des cinq mondes a sa fiche, courte et sans jargon', () => {
  const T = [...new Set(MONDES.flatMap((m) => m.sons).filter((x) => x !== 'e muet' && x !== 'un'))]; assert.equal(T.length, 26); assert.deepEqual(Object.keys(FICHES).sort(), T.sort()); assert.equal(GENERALES.length, 7);
  for (const [k, x] of [...Object.entries(FICHES).map(([k, v]) => [k, v.jeu]), ...GENERALES.map((g) => [g.id, g.texte])]) { const n = x.replace(/«[^»]*»/g, 'x').split(/[.!?…]+(?:\s|$)/).filter((t) => t.trim()).length; assert.ok(n <= 2, `${k} : ${n} phrases`); }
  assert.match(pourquoi('n', 'm'), /nez/); assert.match(pourquoi('v', 'f'), /gorge/);
});
test('jamais de mot qui juge', () => { const t = JSON.stringify([FICHES, GENERALES]) + conseil(p(bien), J).phrase; assert.doesNotMatch(t, /retard|niveau|faible|en avance|%/); });
