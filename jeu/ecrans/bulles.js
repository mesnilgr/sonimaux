// bulles.js — les lettres s’envolent, on n’éclate que les bonnes
import { S, $, $$, scene, hasard, mele, att, dit, pose, consigne, sonDe, anime, BRAVO } from '../outils.js';
import { TOUT } from '../contenu.js';
import { lettres, note } from '../etat.js';
import { PERSO } from '../banque.js';
import { bete, ecrit } from '../dessins.js';
export async function bulles(l) {
  scene.dataset.but = l;
  const autres = lettres().filter((x) => x !== l), faux = autres.length >= 2 ? autres : TOUT.filter((x) => x !== l), N = 4;
  const liste = mele([...Array(N).fill(l), ...Array.from({ length: 5 }, (_, i) => faux[i % faux.length])]);
  pose(`<div class="ciel">${liste.map((x, i) => `<button class="bulle" data-l="${x}" aria-label="${x}" style="--d:${-(i * 1.3) % 5}s;--t:${3.6 + (i % 3) * .7}s">${ecrit(x).svg}</button>`).join('')}</div><div class="guide">${bete(l)}<div class="compte">${'<i></i>'.repeat(N)}</div></div>`, 'bulles');
  const demande = async () => { await dit('Ses lettres s’envolent ! Éclate seulement celles qui font…'); await sonDe(l); };
  consigne(demande); demande(); let n = 0, ratees = 0, pris = ''; $('.guide').onclick = () => { anime($('.guide svg'), 'saute'); sonDe(l); };
  await att(new Promise((ok) => { $$('.bulle').forEach((b) => { b.onclick = () => {
    if (b.classList.contains('pop') || n >= N) return;
    if (b.dataset.l === l) { b.classList.add('pop'); $$('.compte i')[n].className = 'ok'; n++; S.fx.tap(); S.cri(l, 520); $('.guide').style.setProperty('--gros', 1 + n * .12); $$('.bulle.aide').forEach((x) => x.classList.remove('aide')); if (n >= N) setTimeout(ok, 700); }
    else { ratees++; pris = pris || b.dataset.l; anime(b, 'non'); S.cri(b.dataset.l, 600); const x = $$('.bulle').find((q) => q.dataset.l === l && !q.classList.contains('pop')); if (x) x.classList.add('aide'); }
  }; }); }));
  note(l, ratees === 0, { avec: pris }); consigne(null); anime($('.guide svg'), 'saute'); S.fx.bien(); await dit(ratees ? 'Bravo, tu les as toutes !' : hasard(BRAVO)); anime($('.guide svg'), 'gelee', 900); await dit(PERSO[l][1]);
}
