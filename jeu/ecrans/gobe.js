// gobe.js — Gobe-Tout réclame un son ou une syllabe, on lui lance la bonne carte
import { S, $, $$, scene, hasard, mele, att, pause, sur1, dit, ecritSeul, pose, consigne, sonDe, etoile, anime } from '../outils.js';
import { TOUT, estSon, MOTS, enCommun } from '../contenu.js';
import { E, lettres, syllabes, note, fiche } from '../etat.js';
import { MONSTRE } from '../banque.js';
import { GOBE } from '../gags.js';
import { ecrit } from '../dessins.js';
export async function revise(n) {
  // d'abord ce qui est fragile, puis le plus récent
  const poids = (q) => { const s = fiche(q); return (s ? s.rate * 2 - s.suite : 3) + E.eu.indexOf(q) * .15 + Math.random(); };
  const file = E.eu.filter((q) => !MOTS[q]).sort((x, y) => poids(y) - poids(x)); while (file.length < n) file.push(file[file.length % Math.max(1, E.eu.length)]);
  const serie = file.slice(0, n); let rattrapes = 0;
  for (let i = 0; i < serie.length; i++) { const juste = await question(serie[i], i === 0); if (!juste && rattrapes < 3) { rattrapes++; serie.splice(Math.min(serie.length, i + 2), 0, serie[i]); } }
  // le ventre plein : un rot monumental
  const G = $('#hp'); if (G) { $('.cartes').innerHTML = ''; await sur1(() => S.parle(MONSTRE[7])); anime(G, 'rote', 1500); S.bruitage('rot', S.fx.prout); anime(scene, 'secoue', 900); G.style.setProperty('--v', 0); etoile(3); await pause(1400); await sur1(() => S.parle(MONSTRE[5])); } else etoile(2);
}
let repu = 0;
async function question(q, premiere) {
  const memes = estSon(q) ? lettres() : syllabes(), pool = memes.length >= 2 ? memes : estSon(q) ? TOUT : ['sa', 'la', 'si'];
  // les voisins les plus proches d'abord : même consonne ou même voyelle
  const pres = mele(pool.filter((x) => x !== q)).sort((x, y) => enCommun(y, q) - enCommun(x, q)).slice(0, 2);
  const cartes = mele([q, ...pres]);
  if (premiere) repu = 0; pose(`<button class="gobe" id="hp" style="--v:${repu}" aria-label="Réécouter">${GOBE}</button><div class="cartes">${cartes.map((x) => `<button data-l="${x}" aria-label="${x}">${ecrit(x).svg}</button>`).join('')}</div>`, 'question');
  const demande = async () => { if (premiere) { premiere = false; await sur1(() => S.parle(MONSTRE[0])); await dit('Gobe-Tout a faim ! Donne-lui ce qu’il demande.'); } anime($('#hp'), 'parle', 1000); await sonDe(q); };
  consigne(demande); $('#hp').onclick = () => { anime($('#hp'), 'bat', 1000); sonDe(q); }; if (!premiere) ecritSeul(''); demande();
  const G = $('#hp'), vole = async (b) => { const x = b.getBoundingClientRect(), y = G.getBoundingClientRect(); b.style.transition = 'transform .32s cubic-bezier(.4,-.4,.8,1)'; b.style.transform = `translate(${y.left + y.width / 2 - x.left - x.width / 2}px,${y.top + y.height * .66 - x.top - x.height / 2}px) scale(.35)`; b.style.zIndex = 4; G.classList.add('grand'); await pause(330); G.classList.remove('grand'); };
  let fautes = 0; const encore = () => !fini; let fini = false;
  await att(new Promise((ok) => { $$('.cartes button').forEach((b) => { b.onclick = async () => {
    if (b.disabled) return;
    if (b.dataset.l === q) { $$('.cartes button').forEach((x) => { x.disabled = true; }); fini = true; b.classList.add('juste'); S.fx.bien(); await vole(b); b.style.opacity = 0; ok(); }
    else { fautes++; b.disabled = true; await vole(b); if (!encore()) return; // il goûte, il n'aime pas, il recrache
      const gag = hasard(['beurk', 'hoquet', 'fumee']); anime(G, gag, 1300); S.fx.prout(); b.style.transition = 'transform .6s cubic-bezier(.2,1.6,.5,1)'; b.style.transform = 'rotate(360deg)'; await sur1(() => S.parle(gag === 'hoquet' ? MONSTRE[6] : gag === 'fumee' ? MONSTRE[3] : MONSTRE[4])); b.style.transform = ''; if (!encore()) return; await sonDe(b.dataset.l); await pause(200); if (!encore()) return; await sonDe(q); if (fautes >= 2) $(`.cartes [data-l="${q}"]`)?.classList.add('aide'); }
  }; }); }));
  note(q, fautes === 0); consigne(null); repu = Math.min(6, repu + 1); G.style.setProperty('--v', repu); anime(G, 'mache', 900); await sur1(() => S.bruitage('croque', S.fx.tap)); await pause(500); await sonDe(q); if (repu % 2 === 0) await sur1(() => S.parle(MONSTRE[repu % 4 ? 1 : 2])); return fautes === 0;
}
