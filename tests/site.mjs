// Le site tel qu'il est servi hors de Claude : tout se charge, le micro marche, rien ne part ailleurs. node tests/site.mjs [adresse]
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
http.createServer((q, s) => { const u = q.url.replace(/^\/sonimaux\//, '/').split('?')[0], f = path.join(R, u === '/' ? 'index.html' : u); if (!q.url.startsWith('/sonimaux/') || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'x' }); s.end(fs.readFileSync(f)); }).listen(8302);
const url = process.argv[2] || 'http://localhost:8302/sonimaux/';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM||'/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-device-for-media-stream', '--use-file-for-fake-audio-capture=' + R + '/jeu/son/pur-v3-m.wav'] });
// un iPad avec le jeu posé sur l'écran d'accueil : pas de « Safari » dans son nom, et pourtant le micro doit rester proposé
const c = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, permissions: ['microphone'], userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' });
const p = await c.newPage(), soucis = [], hotes = new Set(); let sons = 0;
p.on('pageerror', (e) => soucis.push(e.message)); p.on('response', (r) => { hotes.add(new URL(r.url()).host); if (r.status() >= 400) soucis.push(r.status() + ' ' + r.url()); if (/\/son\//.test(r.url()) && r.ok()) sons++; });
await p.goto(url); await p.waitForTimeout(500); await p.click('#go'); await p.waitForTimeout(2500);
fs.mkdirSync(R + '/tests/ecrans', { recursive: true }); await p.screenshot({ path: R + '/tests/ecrans/site.png' });
await p.evaluate(() => document.querySelector('#bPar').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))); await p.waitForTimeout(400); await p.click('#t-voix');
const n = await p.evaluate(() => [document.querySelectorAll('[data-e]').length, !!document.querySelector('.note')]);
await p.click('[data-e="m"]'); await p.waitForSelector('[data-o="m"]', { timeout: 12000 }); await p.reload(); await p.waitForTimeout(800);
const garde = await p.evaluate(() => window.__sonimaux.S.aVoix('m'));
console.log('boutons Enregistrer', n[0], '| message de blocage', n[1], '| voix gardée après rechargement', garde, '| sons chargés', sons, '| adresses contactées', [...hotes].join(', '), '| soucis', soucis.length ? soucis : 'aucun');
await b.close(); process.exit(soucis.length || n[0] !== 6 || n[1] || !garde ? 1 : 0);
