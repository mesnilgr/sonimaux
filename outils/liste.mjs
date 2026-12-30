// liste.mjs — réécrit dans sw.js la liste des fichiers du jeu et leurs empreintes. À lancer avant chaque mise en ligne : node outils/liste.mjs
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const tous = (d) => fs.readdirSync(path.join(R, d), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? tous(d + '/' + f.name) : [d + '/' + f.name])).sort();
export function liste() {
  const J = tous('jeu').filter((f) => !/\.txt$/.test(f)), sons = J.filter((f) => f.startsWith('jeu/son/')), code = ['./', ...['icone-180.png', 'icone-512.png', 'manifest.webmanifest'], ...J.filter((f) => !f.startsWith('jeu/son/'))];
  const h = (L) => { const x = crypto.createHash('sha256'); for (const f of L) x.update(f).update(fs.readFileSync(path.join(R, f === './' ? 'index.html' : f))); return x.digest('hex').slice(0, 10); };
  return `const CODE = '${h(code)}', SONS = '${h(sons)}';\nconst FICHIERS = ${JSON.stringify(code)};\nconst VOIX = ${JSON.stringify(sons)};`;
}
export const bloc = /\/\* liste \*\/\n([\s\S]*?)\n\/\* fin \*\//;
if (process.argv[1] === new URL(import.meta.url).pathname) { const f = path.join(R, 'sw.js'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(bloc, () => `/* liste */\n${liste()}\n/* fin */`)); console.log('sw.js à jour'); }
