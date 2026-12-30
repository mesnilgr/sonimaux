import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),PORT=+(process.argv[2]||8301),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg','.wav':'audio/wav'};
http.createServer((q,s)=>{const u=q.url.split('?')[0],f=path.join(R,u==='/'?'index.html':u);if(!fs.existsSync(f)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':T[path.extname(f)]||'x'});s.end(fs.readFileSync(f))}).listen(PORT);
fs.mkdirSync(R+'/tests/ecrans',{recursive:true});const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium',args:['--autoplay-policy=no-user-gesture-required']});
const UA='Mozilla/5.0 (Linux; Android 14; Pixel 7; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36';
const G=(x0,x1,n=20,dt=18,o={})=>({x0,x1,n,dt,...o});
const cas=[
 ['normal',{},[G(.2,.75)]],
 ['voix qui ne répond jamais',{tts:'bloque'},[G(.2,.75)]],
 ['aucune voix',{nosynth:1},[G(.2,.75)]],
 ['petit geste',{},[G(.2,.4)]],
 ['trois petits gestes',{},[G(.2,.35),G(.2,.35),G(.2,.35)]],
 ['doigt levé non signalé, puis nouveau geste',{},[G(.2,.3,8,18,{perdu:1}),G(.2,.75)]],
 ['geste repris par le téléphone',{},[G(.2,.4,10,18,{annule:1}),G(.2,.75)]],
 ['son en panne',{sonko:1},[G(.2,.75)]],
 ['part de la droite',{},[G(.8,.3)]],
 ['vers le bas',{},[G(.2,.7,20,18,{dy:160})]],
 ['touche simple sur le copain',{},[G(.88,.88,1)]],
];
const joue=async([nom,o,gestes])=>{
 const c=await b.newContext({viewport:{width:412,height:760},hasTouch:true,isMobile:true,deviceScaleFactor:2,userAgent:UA});const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message.slice(0,60)));await p.route(/googleapis/,r=>r.abort());
 await p.addInitScript(o=>{localStorage.setItem('sonimaux.v1',JSON.stringify({pas:2,eu:['a','s'],st:{},etoiles:0}));if(o.nosynth)Object.defineProperty(window,'speechSynthesis',{value:undefined});if(o.tts)window.claude={use:async n=>n==='tts'?{speak:()=>new Promise(()=>{}),stop(){}}:null};if(o.sonko){AudioContext.prototype.createGain=()=>{throw new Error('son en panne')}}},o);
 await p.goto(`http://localhost:${PORT}/`);await p.locator('#go').tap();
 try{await p.waitForSelector('#choc',{timeout:8000})}catch(e){console.log(nom,'| écran de fusion jamais affiché');return}
 await p.waitForTimeout(500);const r=await p.locator('#choc').boundingBox(),cdp=await c.newCDPSession(p),y=r.y+r.height*.6,X=t=>r.x+r.width*t;
 const T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y}]});
 for(const g of gestes){ if(!await p.$('#choc'))break;
  if(g.perdu)await p.evaluate(()=>{const s=e=>e.stopImmediatePropagation();for(const t of['pointerup','pointercancel'])addEventListener(t,s,{capture:true,once:true})});
  await T('touchStart',X(g.x0),y);for(let i=1;i<=g.n;i++){await T('touchMove',X(g.x0+(g.x1-g.x0)*i/g.n),y+(g.dy||0)*i/g.n);await p.waitForTimeout(g.dt)}
  await T(g.annule?'touchCancel':'touchEnd');await p.waitForTimeout(450)}
 const t0=Date.now();let f='BLOQUÉ (toujours à pousser)';try{await p.waitForSelector('#choc',{state:'detached',timeout:3000});f='fusionne';await p.waitForSelector('.nait .oeuf',{timeout:6000});if(process.argv[3]!=='passif')for(let i=0;i<3;i++){await p.waitForTimeout(500);const e=await p.locator('.eclosion').boundingBox();await p.touchscreen.tap(e.x+e.width/2,e.y+e.height/2)}await p.waitForSelector('#rail',{timeout:40000});f+=`, lecture prête ${((Date.now()-t0)/1000).toFixed(1)} s après`}catch(e){if(f==='fusionne')f+=' MAIS RIEN ENSUITE'}
 if(nom==='normal'){await p.waitForTimeout(700);await p.screenshot({path:`${R}/tests/ecrans/gestes.png`})}
 console.log(nom,'|',f,err.length?'| '+err[0]:'');await c.close();};
await Promise.all([cas.slice(0,4),cas.slice(4,8),cas.slice(8)].map(async l=>{for(const x of l)await joue(x)}));await b.close();process.exit();
