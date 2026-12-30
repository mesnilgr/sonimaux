// zinzin.js — « Vrai ou Zinzin » : un mot qui existe va au musée, un mot inventé va au zoo. Impossible de deviner sans lire.
import { S, $, $$, mele, hasard, att, pause, sur1, dit, pose, consigne, sonDe, etoile, anime, boum } from '../outils.js';
import { MOTS, ZINZINS } from '../contenu.js';
import { E, a, note, garde } from '../etat.js';
import { OBJET } from '../dessins.js';
import { zinzin, BLABLA } from '../scenes.js';
import { liseGlisse } from './fusion.js';
const MUSEE = '<svg viewBox="0 0 200 170" aria-hidden="true"><path d="M100 8l86 44v14H14V52z" fill="#ffc21a" stroke="#2b1b3d" stroke-width="6" stroke-linejoin="round"/><path d="M34 70v66M78 70v66M122 70v66M166 70v66" stroke="#2b1b3d" stroke-width="24"/><path d="M34 70v66M78 70v66M122 70v66M166 70v66" stroke="#fff3dc" stroke-width="13"/><path d="M12 138h176v22H12z" fill="#ff5a3c" stroke="#2b1b3d" stroke-width="6" stroke-linejoin="round"/><circle cx="100" cy="40" r="9" fill="#2b1b3d"/></svg>';
const ZOO = '<svg viewBox="0 0 200 170" aria-hidden="true"><path d="M24 160V70Q24 12 100 12t76 58v90z" fill="#e8488a" stroke="#2b1b3d" stroke-width="6"/><path d="M40 156V74q0-46 60-46t60 46v82z" fill="#3a2350"/><circle cx="78" cy="82" r="17" fill="#fff"/><circle cx="122" cy="76" r="22" fill="#fff"/><circle cx="82" cy="85" r="8" fill="#2b1b3d"/><circle cx="118" cy="80" r="10" fill="#2b1b3d"/><path d="M76 116q26 22 50-2" fill="none" stroke="#ffc21a" stroke-width="7" stroke-linecap="round"/><path d="M12 160h176" stroke="#2b1b3d" stroke-width="8" stroke-linecap="round"/></svg>';

async function un(m, premier) {
  const vrai = m in MOTS; pose(`<div class="apparition"><span>?</span></div><div class="pupitre"></div><div class="cartes portes"></div>`, 'zinzins');
  await liseGlisse(m, 'Un vrai mot, ou un mot zinzin ? Lis-le bien !');
  $('.portes').innerHTML = `<button data-l="vrai" aria-label="Le musée des choses vraies">${MUSEE}</button><button data-l="faux" aria-label="Le zoo des Zinzins">${ZOO}</button>`;
  const demande = () => dit('S’il existe, au musée ! S’il est inventé, au zoo !'); consigne(demande); if (premier) demande();
  const b = await att(new Promise((ok) => { $$('.portes button').forEach((x) => { x.onclick = () => ok(x); }); }));
  consigne(null); $$('.portes button').forEach((x) => { x.disabled = true; }); const bien = (b.dataset.l === 'vrai') === vrai, A = $('.apparition');
  if (bien) b.classList.add('juste'); else { anime(b, 'non'); $(`.portes [data-l="${vrai ? 'vrai' : 'faux'}"]`).classList.add('juste'); S.fx.boing(); }
  if (vrai) { note(m, bien, { cartes: 2 }); A.innerHTML = `<div class="socle">${OBJET[m]}</div>`; S.fx.chute(); await dit(bien ? 'Oui, ça existe ! Au musée !' : 'Celui-là existe pour de vrai.'); await sonDe(m); }
  else {
    boum(A); A.innerHTML = `<div class="nait ne">${zinzin(m)}</div>`; if (!E.zoo.includes(m)) { E.zoo.push(m); garde(); }
    if (bien) { await dit('Ce mot n’existe pas ! C’est un Zinzin !'); anime($('.nait'), hasard(['toupie', 'gelee']), 900); await sur1(() => S.parle(hasard(BLABLA)), 3500); } else await dit('Celui-là, on l’a inventé !');
    await sonDe(m); anime($('.nait'), 'saute');
  }
  if (bien) etoile(2); await pause(700); return bien;
}
/** n mots, toujours au moins un vrai et un inventé, dans un ordre imprévisible. */
export async function vraiOuZinzin(n = 4) {
  const vrais = mele(Object.keys(MOTS).filter(a)), faux = mele(ZINZINS).sort((x, y) => E.zoo.includes(x) - E.zoo.includes(y)); let v = 1 + Math.floor(Math.random() * (n - 1)); v = Math.max(1, Math.min(v, vrais.length));
  const serie = mele([...vrais.slice(0, v), ...faux.slice(0, n - v)]); let repris = 0;
  for (let i = 0; i < serie.length; i++) if (!await un(serie[i], i === 0) && repris < 1) { repris++; serie.push(serie[i]); }
  // la photo de famille du zoo
  pose(`<div class="ronde">${E.zoo.map(zinzin).join('')}</div>`, 'fete zoo'); S.bruitage('hourra', S.fx.fete); $$('.ronde svg').forEach((x) => { x.onpointerdown = () => { S.fx.boing(); etoile(0); }; }); await sur1(() => S.parle(hasard(BLABLA)), 3500); await pause(1500);
}
