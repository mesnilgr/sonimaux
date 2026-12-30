import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { liste, bloc } from '../../outils/liste.mjs';
test('sw.js connaît tous les fichiers, dans leur version actuelle', () => { assert.equal(fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8').match(bloc)[1], liste(), 'lancer : node outils/liste.mjs'); });
