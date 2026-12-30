import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const VITE=+(process.env.VITE||6), DUREE=+(process.env.DUREE||10);const PORT=8200+Math.floor(Math.random()*700);const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'), T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg','.wav':'audio/wav'};
http.createServer((q,s)=>{const f=path.join(R,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':T[path.extname(f)]||'x'});s.end(fs.readFileSync(f))}).listen(PORT);
const [W,H,tag,err]=[+process.argv[2]||1024,+process.argv[3]||768,process.argv[4]||'pad',+process.argv[5]||0];
const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/opt/pw-browsers/chromium',args:['--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true});const p=await c.newPage();const E=[];
p.on('pageerror',e=>E.push('ERR '+e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load|ERR_/.test(m.text())&&E.push(m.text()));
// la voix de synthèse n'existe pas ici : on la rend instantanée et on note ce qui est dit
await p.addInitScript(`var MUET=${process.argv[6]==='muet'};if(MUET)window.claude={use:async n=>n==='tts'?{speak:()=>new Promise(()=>{}),stop(){}}:null}`);await p.addInitScript(()=>{window.__dit=[];const st=window.setTimeout;const K=+(new URLSearchParams(location.search).get('vite')||6);window.setTimeout=(f,ms,...a)=>st(f,(ms||0)/K,...a);
 // le jeu vit K fois plus vite, voix comprises, et l'essai saute d'un jour à l'autre
 const D0=Date,t0=D0.now();window.__jours=+(sessionStorage.getItem('jours')||0);class D extends D0{constructor(...x){if(x.length)super(...x);else super(D.now())}static now(){return t0+(D0.now()-t0)*K+window.__jours*864e5}}window.Date=D;
 const go=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...x){if(!this.loop)this.playbackRate.value*=K;return go.apply(this,x)};Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],cancel(){},speak(u){window.__dit.push(u.text);if(MUET)return;u.onstart&&u.onstart();setTimeout(()=>u.onend&&u.onend(),60)}}});});
await p.route(/googleapis|gstatic/,r=>r.abort());
await p.goto('http://localhost:'+PORT+'/?vite='+VITE+(process.env.APERCU?'&apercu=1':''));await p.waitForTimeout(500); // APERCU=1 : l'étape 5, encore fermée
fs.mkdirSync(R+'/tests/ecrans',{recursive:true});const shot=n=>p.screenshot({path:`${R}/tests/ecrans/${tag}-${n}.png`});await shot('00ile');
const vus=new Set();const t0=Date.now();let der='',derT=Date.now(),fautes=0;
if(DUREE!==10)await p.evaluate(d=>{window.__sonimaux.E.regl.duree=d},DUREE);
await p.click('#go');let nuits=0;const minutes=[];const bon=process.env.SAIT?1:0; // SAIT=1 : un enfant qui connaît déjà tout le premier jour
while(Date.now()-t0<+(process.env.MAX||900)*1000){
  const s=await p.evaluate(()=>{const $=q=>document.querySelector(q),E=window.__sonimaux.E;const cur=window.__sonimaux.PARCOURS[E.pas]||[],but=$('#scene').dataset.but;return{cl:$('#scene').className,cur,premier:E.premier,cours:!!E.cours,but,mot:$('.petit svg')?.getAttribute('aria-label')?.split(' ')[1],pas:E.pas,rail:!!$('#rail:not(.mange)'),choc:!!$('#choc'),aff:$('.affiche svg')?.getAttribute('aria-label'),cases:document.querySelectorAll('.cases i').length,pleines:document.querySelectorAll('.cases i:not(:empty)').length,html:$('#scene').innerHTML.length,ov:document.documentElement.scrollWidth>innerWidth||$('#scene').scrollHeight>$('#scene').clientHeight+2}});
  if(await p.$('#bave')){if(!vus.has('bave')){vus.add('bave');await p.waitForTimeout(400);await shot('bave')}for(const t of await p.$$('.tache:not(.parti)')){const r=await t.boundingBox();if(r){await p.mouse.move(Math.min(W-5,r.x+r.width/2),Math.max(5,r.y+r.height/2));await p.mouse.down();await p.mouse.up()}}}
  if(await p.$('.nait .oeuf')){if(!vus.has('oeuf')){vus.add('oeuf');await p.waitForTimeout(300);await shot('oeuf')}await p.click('.eclosion',{force:true,timeout:400}).catch(()=>{})}
  if(await p.$('#tresor')){if(!vus.has('tresor')){vus.add('tresor');await shot('tresor')}await p.click('#tresor',{force:true,timeout:400}).catch(()=>{});if(await p.$('.sorti')&&!vus.has('sorti')){vus.add('sorti');await p.waitForTimeout(150);await shot('sorti')}}
  for(const q of ['.enorme','.rock','.surprise','.beurk','.fumee','.hoquet','.rote'])if(!vus.has(q)&&await p.$(q)){vus.add(q);await shot('gag'+q.slice(1))}
  const cle=s.cl+(s.cur?.[0]||'')+(s.rail?'r':'')+(s.cases?'c':'')+(s.aff?'l':'')+(s.choc?'x':'');
  if(!vus.has(cle)&&s.cl!=='ile'){vus.add(cle);await p.waitForTimeout(350);await shot(String(vus.size).padStart(2,'0')+cle);if(s.ov)console.log('DEBORDE',cle)}
  if(s.pas+''+s.html!==der){der=s.pas+''+s.html;derT=Date.now()}else if(Date.now()-derT>25000){console.log('BLOQUE',JSON.stringify(s));await shot('bloque');break}
  if(s.cl==='dodo'){if(await p.$('#ret')){const x=await p.evaluate(()=>{const E=window.__sonimaux.E,z=E.seances.at(-1);return{min:z.min,n:z.nouveau.join(''),j:z.justes,t:z.total,pas:E.pas,eu:E.eu.length}});minutes.push(x.min);nuits++;console.log('séance',nuits,JSON.stringify(x));if(nuits===1){await p.waitForTimeout(400);await shot('dodo')}
    await p.click('#ret');await p.waitForTimeout(300);if(nuits===1){await shot('nuit');if(await p.$('#go'))console.log('ERREUR : le bouton Jouer est resté');await p.click('.plage button')}
    if(x.pas>=await p.evaluate(()=>window.__sonimaux.PARCOURS.length)||nuits>=+(process.env.NUITS||12)||process.env.APERCU){console.log('FINI en',Math.round((Date.now()-t0)/1000),'s');await p.waitForTimeout(400);await shot('99fin');break}
    await p.evaluate(d=>{sessionStorage.setItem('jours',+(sessionStorage.getItem('jours')||0)+1)});await p.reload();await p.waitForTimeout(400);if(DUREE!==10)await p.evaluate(d=>{window.__sonimaux.E.regl.duree=d},DUREE);await p.click('#go')}}
  else if(s.cl==='phrase'&&!s.rail){await p.evaluate(err=>{const m=[...document.querySelectorAll('.relis button')].map(b=>b.dataset.mot.toLowerCase());if(!m.length)return;const [B,r]=document.querySelector('.choix')?[[...document.querySelectorAll('.choix .place:not(:disabled)')],m[0]]:[[...document.querySelectorAll('.scenes button:not(:disabled)')],m[2]==='mal'?'mal:'+m[0]:'salir:'+m[3]];const f=Math.random()<err;const x=f?B[Math.floor(Math.random()*B.length)]:B.find(b=>b.dataset.r===r);x&&x.click()},err);await p.waitForTimeout(250)}
  else if(s.cl==='zinzins'&&!s.rail)await p.evaluate(()=>{const B=[...document.querySelectorAll('.portes button:not(:disabled)')];B.length&&B[Math.floor(Math.random()*B.length)].click()});
  else if(s.cl==='chasse')if(Math.random()<err)await p.evaluate(l=>{const b=[...document.querySelectorAll('.buissons button')].find(b=>b.dataset.l!==l);b&&b.click()},s.cur[1]).then(()=>p.waitForTimeout(500));else await p.click(`.buissons [data-l="${s.cur[1]}"]`,{timeout:500,force:true}).catch(()=>{});
  else if(s.cl==='bulles')await p.evaluate(([l,f])=>{const x=f&&document.querySelector(`.bulle:not([data-l="${l}"])`);(x||document.querySelector(`.bulle[data-l="${l}"]:not(.pop)`))?.click()},[s.but,Math.random()<err/3]);
  else if(s.choc||s.rail){const z=await p.$(s.choc?'#choc':'#rail');const r=await z?.boundingBox();if(r){await p.mouse.move(r.x+4,r.y+r.height/2);await p.mouse.down();for(let i=0;i<=24;i++){await p.mouse.move(r.x+r.width*i/24,r.y+r.height/2);await p.waitForTimeout(16);if(i===12&&!vus.has('m'+s.choc)){vus.add('m'+s.choc);await shot('mi'+(s.choc?'choc':'rail'))}}await p.mouse.up();await p.waitForTimeout(400)}}
  else if(s.cl==='question'){let q=s.aff;if(!q&&s.cases){const M={ami:['a','mi'],lama:['la','ma'],solo:['so','lo'],salami:['sa','la','mi'],sol:['s','o','l']};q=M[s.mot]?.[s.pleines]}
    if(!q)q=s.but;
    const faux=!s.premier?!bon:Math.random()<err;await p.evaluate(([q,f])=>{const B=[...document.querySelectorAll('.cartes button:not(:disabled)')];const x=q&&!f?B.find(b=>b.dataset.l===q):B[Math.floor(Math.random()*B.length)];x&&x.click()},[q,faux]);await p.waitForTimeout(250)}
  await p.waitForTimeout(120);
}
if(tag==='pad'){await p.waitForTimeout(500);await p.click('#labo');await p.waitForTimeout(300);for(const [x,y] of [['l','a'],['a','l'],['s','s'],['s','m']]){await p.click(`.cartes [data-l="${x}"]`);await p.waitForTimeout(200);await p.click(`.cartes [data-l="${y}"]`);await p.waitForTimeout(1900);await shot('labo'+x+y);await p.waitForTimeout(2600)}
 await p.click('#bIle');await p.focus('#bPar');await p.keyboard.press('Enter');await p.waitForTimeout(300);await shot('parents');await p.click('#t-voix');
 // un fichier audio de parent : 1,5 s de son tenu
 const sr=22050,n=sr*2,buf=Buffer.alloc(44+n*2);buf.write('RIFF',0);buf.writeUInt32LE(36+n*2,4);buf.write('WAVEfmt ',8);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(1,22);buf.writeUInt32LE(sr,24);buf.writeUInt32LE(sr*2,28);buf.writeUInt16LE(2,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(n*2,40);for(let i=0;i<n;i++)buf.writeInt16LE(i>5000&&i<38000?Math.sin(i*.06)*9000:0,44+i*2);
 await p.setInputFiles('#f-m',{name:'m.wav',mimeType:'audio/wav',buffer:buf});await p.waitForTimeout(800);console.log('import:',await p.textContent('#pMsg'));
 await p.reload();await p.waitForTimeout(700);console.log('voix gardée:',await p.evaluate(()=>window.__sonimaux.S.aVoix('m')),'partie gardée:',await p.evaluate(()=>window.__sonimaux.E.eu.length));}
console.log('minutes de jeu par séance :',minutes.join(' '));console.log(E.length?E.join('\n'):'aucune erreur',[...vus].length,'écrans');await b.close();process.exit();
