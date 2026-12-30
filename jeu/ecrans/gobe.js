// gobe.js — Gobe-Tout réclame un son ou une syllabe, on lui lance la bonne carte
import { S, $, $$, scene, mele, att, pause, sur1, dit, ecritSeul, pose, consigne, sonDe, fond, etoile, anime } from '../outils.js';
import { TOUT, estSon, DIRE, enCommun, voisins } from '../contenu.js';
import { E, lettres, syllabes, note, fiche, jourDe } from '../etat.js';
import { REGLES, serie, leurres, combien } from '../revision.js';
import { MONSTRE } from '../banque.js';
import { GOBE } from '../gags.js';
import { ecrit } from '../dessins.js';
let repu = 0, tetes = 0; const regals = [];
// la bonne réponse a le grand spectacle ; aucun numéro ne revient avant que tous soient passés
const REGALS = [
  async (G) => { anime(G, 'toupie', 800); S.fx.boing(); await pause(700); },
  async (G) => { anime(G, 'hoquet', 1300); await sur1(() => S.parle(MONSTRE[6]), 2600); },
  async (G) => { G.style.setProperty('--v', repu + 5); S.fx.chute(); await pause(650); G.style.setProperty('--v', repu); S.fx.prout(); await pause(400); },
  async (G) => { anime(G, 'rote', 1400); await sur1(() => S.parle(MONSTRE[1]), 2200); },
  async (G) => { anime(G, 'riffe', 1500); S.fx.riff(); await pause(1300); },
  async (G) => { anime(G, 'saute', 700); await sur1(() => S.parle(MONSTRE[2]), 2000); anime(G, 'gelee', 700); },
];
/** Le monstre et ses cartes. */
export const table = (cartes, v = repu) => pose(`<button class="gobe" id="hp" style="--v:${v}" aria-label="Réécouter">${GOBE}</button><div class="cartes n${cartes.length}">${cartes.map((x) => `<button data-l="${x}" aria-label="${x}">${ecrit(x).svg}</button>`).join('')}</div>`, 'question');
/** La carte vole jusqu'à la gueule. */
export async function vole(b, G) { const x = b.getBoundingClientRect(), y = G.getBoundingClientRect(); b.style.transition = 'transform .32s cubic-bezier(.4,-.4,.8,1)'; b.style.transform = `translate(${y.left + y.width / 2 - x.left - x.width / 2}px,${y.top + y.height * .66 - x.top - x.height / 2}px) scale(.35)`; b.style.zIndex = 4; G.classList.add('grand'); await pause(330); G.classList.remove('grand'); }

/** Une révision de n questions. fini() dit si la séance est au bout de son temps ; facile : seulement des sons. */
export async function revise(n, { facile = false, fini = () => false } = {}) {
  const items = facile ? lettres() : E.eu.filter((q) => estSon(q) || DIRE[q]), file = serie(items, fiche, n, jourDe()); let rattrapes = 0; repu = tetes = 0;
  for (let i = 0; i < file.length; i++) {
    const juste = await question(file[i], i === 0); if (!juste && rattrapes < 3) { rattrapes++; file.splice(Math.min(file.length, i + REGLES.retour), 0, file[i]); }
    if (E.cours && E.cours.rates >= REGLES.seance.rates) { E.cours.facile = true; E.cours.rates = 0; break; } // trois ratés de suite : on change de jeu, un cran plus bas
    if (juste && fini()) break;
  }
  // le ventre plein : un rot monumental
  const G = $('#hp'); if (G) { $('.cartes').innerHTML = ''; await sur1(() => S.parle(MONSTRE[7])); anime(G, 'rote', 1500); S.bruitage('rot', S.fx.prout); anime(scene, 'secoue', 900); G.style.setProperty('--v', 0); etoile(3); await pause(1400); await sur1(() => S.parle(MONSTRE[5])); } else etoile(2);
}
/** Une question. L'aide monte par marches : réentendre, puis une carte en moins, puis la voix étire et la bonne carte brille. */
export async function question(q, premiere, { simple = false } = {}) {
  const memes = estSon(q) ? lettres() : syllabes(), n = combien(lettres().length), pool = memes.length >= Math.min(n, 3) ? memes : [...new Set([...memes, ...(estSon(q) ? TOUT : ['sa', 'la', 'si'])])];
  const cartes = mele([q, ...leurres(q, pool, n - 1, { fiche: fiche(q), voisins, commun: enCommun })]); table(cartes); scene.dataset.but = q;
  const demande = async () => { if (premiere) { premiere = false; await sur1(() => S.parle(MONSTRE[0])); await dit('Gobe-Tout a faim ! Donne-lui ce qu’il demande.'); } anime($('#hp'), 'parle', 1000); await sonDe(q); };
  consigne(demande); $('#hp').onclick = () => { anime($('#hp'), 'bat', 1000); sonDe(q); }; if (!premiere) ecritSeul(''); demande();
  const G = $('#hp'), bonne = $(`.cartes [data-l="${q}"]`); let fautes = 0, fini = false, avec = '';
  await att(new Promise((ok) => { $$('.cartes button').forEach((b) => { b.onclick = async () => {
    if (b.disabled) return;
    if (b === bonne) { $$('.cartes button').forEach((x) => { x.disabled = true; }); fini = true; b.classList.add('juste'); S.fx.bien(); await vole(b, G); b.style.opacity = 0; ok(); return; }
    fautes++; const f = fautes; avec = avec || b.dataset.l; b.disabled = true; await vole(b, G); if (fini) return;
    // il goûte, il n'aime pas, il recrache : une petite grimace la première fois, puis presque rien
    anime(G, tetes ? 'non' : 'beurk', tetes ? 450 : 800); b.style.transition = 'transform .4s'; b.style.transform = ''; if (!tetes++) await sur1(() => S.parle(MONSTRE[4]), 2500); else await pause(300); if (fini) return;
    const reste = $$('.cartes button').filter((x) => !x.disabled && x !== bonne);
    if (f === 1 && reste.length) { await sonDe(b.dataset.l); await pause(200); if (!fini) await sonDe(q); return; }
    $$('.cartes button:disabled').forEach((x) => { x.style.transition = 'opacity .4s,transform .4s'; x.style.opacity = 0; x.style.transform = 'scale(.5)'; });
    if (f === 2 && reste.length) return void await sonDe(q);
    bonne.classList.add('aide'); await fond(q, 650); if (!fini) await sonDe(q);
  }; }); }));
  note(q, fautes === 0, { avec, aide: bonne.classList.contains('aide'), cartes: cartes.length }); consigne(null); repu = Math.min(6, repu + 1); G.style.setProperty('--v', repu); anime(G, 'mache', 700); await sur1(() => S.bruitage('croque', S.fx.tap)); await pause(300); await sonDe(q);
  if (simple) return fautes === 0; if (!fautes) { etoile(1); if (!regals.length) regals.push(...mele(REGALS)); await regals.pop()(G); } return fautes === 0;
}
