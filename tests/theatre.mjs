// Chaque verbe avec chaque personnage, et les six Zinzins : une planche de captures dans tests/ecrans/theatre-*.png. node tests/theatre.mjs
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright-core'), R = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
http.createServer((q, s) => { const u = q.url.split('?')[0], f = path.join(R, u === '/' ? 'index.html' : u); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'x' }); s.end(fs.readFileSync(f)); }).listen(8303);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1024, height: 768 } }), E = []; p.on('pageerror', (e) => E.push(e.message)); await p.route(/googleapis/, (r) => r.abort());
fs.mkdirSync(R + '/tests/ecrans', { recursive: true }); await p.goto('http://localhost:8303/?apercu=1'); await p.click('h1');
const scene = (html) => p.evaluate((h) => { const s = document.querySelector('#scene'); s.className = 'phrase joue'; s.innerHTML = h; }, html), N = ['malo', 'milo', 'lola'];
for (const [i, v] of ['mal', 'salir', 'rire', 'avaler', 'laver'].entries()) for (const [k, q] of N.entries()) {
  await p.evaluate(async () => { const S = await import('/jeu/scenes.js'); document.querySelector('#scene').className = 'phrase joue'; document.querySelector('#scene').innerHTML = S.theatre(); });
  const t0 = Date.now(), fini = p.evaluate(async ([v, q, c]) => { const S = await import('/jeu/scenes.js'), e = (x) => document.querySelector(`.theatre .acteur[data-p="${x}"]`); await S.VERBES[v](e(q), e(c), false); return true; }, [v, q, N[(k + 1) % 3]]);
  await p.waitForTimeout([1900, 1700, 700, 1300, 1000][i]); await p.screenshot({ path: `${R}/tests/ecrans/theatre-${v}-${q}.png` });
  const ok = await Promise.race([fini, new Promise((r) => setTimeout(() => r(false), 20000))]); if (!ok) E.push(`${v} ${q} ne finit pas`); console.log(v, q, ((Date.now() - t0) / 1000).toFixed(1) + ' s');
}
const z = await p.evaluate(async () => { const S = await import('/jeu/scenes.js'), C = await import('/jeu/contenu.js'), net = (x) => x.replace(/z[a-z]+\d+/g, ''); return { html: C.ZINZINS.map(S.zinzin).join(''), memes: C.ZINZINS.every((m) => net(S.zinzin(m)) === net(S.zinzin(m))), tous: new Set(C.ZINZINS.map((m) => net(S.zinzin(m)))).size === C.ZINZINS.length }; });
await scene(`<div class="ronde">${z.html}</div>`); await p.evaluate(() => { document.querySelector('#scene').className = 'fete zoo'; }); await p.waitForTimeout(500); await p.screenshot({ path: R + '/tests/ecrans/theatre-zinzins.png' });
if (!z.memes || !z.tous) E.push('Zinzins instables ou jumeaux'); console.log(E.length ? E.join('\n') : 'aucune erreur'); await b.close(); process.exit(E.length ? 1 : 0);
