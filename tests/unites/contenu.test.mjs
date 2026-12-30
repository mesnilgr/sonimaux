import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { DIT } from '../../jeu/banque.js'; import { PHRASES, ZINZINS, MOTS, sonsJusqua } from '../../jeu/contenu.js'; import { obstacle, motsDe } from '../../jeu/graphemes.js';
const son = (t) => { assert.ok(DIT[t], `pas de voix pour « ${t} »`); assert.ok(fs.existsSync(new URL(`../../jeu/son/${DIT[t]}.mp3`, import.meta.url)), `fichier absent : ${DIT[t]}`); };
test('chaque voix annoncée a son fichier', () => Object.keys(DIT).forEach(son));
test('chaque phrase, mot et Zinzin a sa voix', () => { PHRASES.forEach((p) => son(p.texte)); ZINZINS.forEach(son); Object.entries(MOTS).forEach(([m, x]) => { son(m); son(x.dit); }); });
test('chaque phrase jouée se déchiffre avec les sons de l’île', () => { for (const p of PHRASES) for (const m of motsDe(p.texte)) assert.equal(obstacle(m, sonsJusqua(1)), '', p.texte); });
test('le contenu nouveau est fermé tant que les voix ne sont pas validées', async () => { const c = await import('../../jeu/contenu.js'); assert.equal(c.LIRE, false); });
