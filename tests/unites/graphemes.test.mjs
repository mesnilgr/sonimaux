import test from 'node:test'; import assert from 'node:assert/strict';
import { sonsDe, motsDe, obstacle } from '../../jeu/graphemes.js';
import { MONDES, sonsJusqua, MOTS, DIRE, PARCOURS } from '../../jeu/contenu.js';
test('les mots se découpent en sons', () => {
  const cas = { chou: 'ch ou', domino: 'd o m i n o', dragon: 'd r a g on', lapin: 'l a p in', minou: 'm i n ou', animal: 'a n i m a l', bonbon: 'b on b on', roi: 'r oi', ours: 'ou r s', banane: 'b a n a n e', un: 'un', sa: 's a', danse: 'd an s e' };
  for (const [m, s] of Object.entries(cas)) assert.equal(sonsDe(m).join(' '), s, m);
});
test('les pièges du français sont refusés', () => {
  const tout = sonsJusqua(5);
  for (const [m, r] of [['visa', /z/], ['rose', /z/], ['cerise', /c doux/], ['girafe', /g doux/], ['balle', /double/], ['merci', /è|doux/], ['perdu', /è/], ['chat', /muette/], ['loup', /muette/], ['homme', /h/], ['zoo', /z/]]) assert.match(obstacle(m, tout), r, m);
  assert.equal(obstacle('danse', tout), ''); assert.match(obstacle('lune', sonsJusqua(3)), /muet/); assert.equal(obstacle('le', sonsJusqua(3)), '');
  assert.match(obstacle('lama', ['a', 'l']), /m/);
});
test('chaque mot, Zinzin et phrase se lit avec les sons de son monde', () => {
  for (const M of MONDES) for (const m of [...M.mots, ...M.zinzins, ...M.phrases.flatMap(motsDe)]) assert.equal(obstacle(m, sonsJusqua(M.n)), '', `monde ${M.n} : ${m}`);
});
test('aucun Zinzin n’est un vrai mot du jeu', () => { const vrais = MONDES.flatMap((m) => m.mots); for (const z of MONDES.flatMap((m) => m.zinzins)) assert.ok(!vrais.includes(z), z); });
test('le parcours ne montre rien avant que ses sons soient connus', () => {
  const vus = []; for (const [k, v] of PARCOURS) { if (k === 'lettre') vus.push(v); if (k === 'syl') assert.ok(DIRE[v] && !obstacle(v, vus), v); if (k === 'mot') assert.ok(!obstacle(v, vus) && MOTS[v].syl.join('') === v, v); }
});
