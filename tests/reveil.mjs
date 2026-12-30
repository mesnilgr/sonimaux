// Le son avec les règles normales du navigateur : rien n'est permis avant un vrai toucher. node tests/reveil.mjs [adresse]
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const R = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.woff2': 'font/woff2' };
http.createServer((q, s) => { const u = q.url.split('?')[0], f = path.join(R, u === '/' ? 'index.html' : u); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'x' }); s.end(fs.readFileSync(f)); }).listen(8306);
const url = process.argv[2] || 'http://localhost:8306/';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--autoplay-policy=document-user-activation-required'] });
let rate = 0;
for (const [nom, vue] of [['téléphone', { width: 412, height: 800 }], ['tablette', { width: 1024, height: 768 }]]) {
  const c = await b.newContext({ viewport: vue, hasTouch: true, isMobile: true }), p = await c.newPage();
  await p.addInitScript(() => { // on écoute ce qui sort vraiment du haut-parleur
    window.__ctx = []; const f = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (d, ...x) { const r = f.call(this, d, ...x); if (d === this.context.destination) { const a = this.context.createAnalyser(); a.fftSize = 2048; f.call(this, a); window.__ctx.push([this.context, a]); } return r; };
    window.__niveau = () => { let m = 0; for (const [, a] of window.__ctx) { const t = new Float32Array(2048); a.getFloatTimeDomainData(t); for (const v of t) m = Math.max(m, Math.abs(v)); } return m; };
  });
  const mesure = async (n) => { let m = 0; for (let i = 0; i < 30; i++) { m = Math.max(m, await p.evaluate(() => window.__niveau())); await p.waitForTimeout(100); } const e = await p.evaluate(() => window.__ctx.map(([x]) => x.state).join()); console.log(nom, '|', n, '|', e || 'pas de son créé', '| niveau', m.toFixed(3)); if (m < .01) rate++; };
  const touche = async (q) => { const r = await p.locator(q).first().boundingBox(); await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); };
  await p.goto(url); await p.waitForTimeout(1200);
  await touche('#go'); await mesure('premier toucher sur Jouer');
  await p.reload(); await p.waitForTimeout(1500); await touche('#go'); await mesure('deuxième visite');
  await c.close();
}
// iPad simulé : Safari 17 (la page se déclare lecteur) puis plus ancien (un lecteur vide tourne). Le vrai mode silencieux ne se simule pas ici.
for (const neuf of [true, false]) {
  const c = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Safari/605.1.15' }), p = await c.newPage();
  await p.addInitScript((n) => { window.__lu = 0; const f = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { const r = f.call(this); r.then(() => { window.__lu = 1; }, () => {}); return r; }; Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { get: () => 5 }); if (n) Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' } }); }, neuf);
  await p.goto(url); await p.waitForTimeout(1200); await p.touchscreen.tap(20, 400); await p.waitForTimeout(600);
  const r = await p.evaluate(() => ({ session: navigator.audioSession && navigator.audioSession.type, lecteur: window.__lu })); console.log('iPad', neuf ? 'récent' : 'ancien', JSON.stringify(r)); if (neuf ? r.session !== 'playback' || r.lecteur : !(r.lecteur > 0)) rate++;
  await c.close();
}
await b.close(); process.exit(rate ? 1 : 0);
