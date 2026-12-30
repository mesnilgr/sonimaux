// premier.js — le premier jour : ne pas faire subir les abeilles à un enfant qui connaît déjà ses lettres
import { S, $, $$, scene, mele, att, pause, sur1, dit, pose, consigne, sonDe, etoile, anime } from '../outils.js';
import { PARCOURS, MOTS, TOUT, DIRE, enCommun, voisins, nouvelle } from '../contenu.js';
import { E, garde, gagne, metFiche, jourDe } from '../etat.js';
import { REGLES, leurres, perdu, acquis, sautee } from '../revision.js';
import { MONSTRE } from '../banque.js';
import { ecrit, OBJET } from '../dessins.js';
import { table, vole } from './gobe.js';
const du = (k) => PARCOURS.filter((p) => p[0] === k).map((p) => p[1]);
/** Une seule touche par question. Il mange tout de bon cœur : ici, personne ne se trompe. */
async function goute(items, n, pool) {
  const rep = [];
  for (const q of items.slice(0, n)) {
    if (perdu(rep, n, REGLES.premier.bons)) break; table(mele([q, ...leurres(q, pool, 3, { voisins, commun: enCommun })]), rep.length); scene.dataset.but = q;
    const G = $('#hp'), demande = () => { anime(G, 'parle', 1000); return sonDe(q); }; consigne(demande); G.onclick = demande; demande();
    const b = await att(new Promise((ok) => { $$('.cartes button').forEach((x) => { x.onclick = () => ok(x); }); })); consigne(null); $$('.cartes button').forEach((x) => { x.disabled = true; });
    rep.push(b.dataset.l === q); await vole(b, G); b.style.opacity = 0; anime(G, 'mache', 700); await sur1(() => S.bruitage('croque', S.fx.tap)); etoile(1); await pause(350);
  } return rep;
}
/** Les images disent leur nom, puis il lit un mot et touche la bonne. */
async function lit(L) {
  const rep = [], images = () => mele(L).map((x) => `<button data-l="${x}" aria-label="image">${OBJET[x]}</button>`).join('');
  pose(`<div class="affiche"></div><div class="cartes objets">${images()}</div>`, 'question'); consigne(null); for (const b of $$('.cartes button')) { anime(b, 'bat', 900); await dit(MOTS[b.dataset.l].dit); }
  for (const m of mele(L)) {
    pose(`<div class="affiche">${ecrit(m).svg}</div><div class="cartes objets">${images()}</div>`, 'question'); scene.dataset.but = m; const demande = () => dit('Lis le mot, puis touche la bonne image.'); consigne(demande); if (!rep.length) demande();
    const b = await att(new Promise((ok) => { $$('.cartes button').forEach((x) => { x.onclick = () => ok(x); }); })); consigne(null); rep.push([m, b.dataset.l === m]); $$('.cartes button').forEach((x) => { x.disabled = true; }); anime(b, 'saute'); S.fx.bien(); etoile(1); await pause(700);
  } return rep.every((x) => x[1]) ? L : [];
}
export async function premierJour() {
  const R = REGLES.premier, L = du('lettre'), Y = du('syl'), M = du('mot').filter((m) => PARCOURS.findIndex((p) => p[1] === m) < PARCOURS.findIndex((p) => p[0] === 'etape' && p[1] === 4)).slice(0, R.mots); let su = [];
  pose('', 'question'); table([]); await sur1(() => S.parle(MONSTRE[0])); await dit(nouvelle('Montre à Gobe-Tout ce que tu sais déjà !', 'Gobe-Tout a faim ! Donne-lui ce qu’il demande.'));
  const sons = acquis(L, await goute(L, R.sons, TOUT), R); su = sons;
  if (sons.length >= R.bons) { const lisibles = Y.filter((y) => [...sons].filter((s) => y.includes(s)).length === 2), ordre = mele(lisibles).sort((x, y) => (Object.keys(DIRE).indexOf(x) % 3) - (Object.keys(DIRE).indexOf(y) % 3)), syl = acquis(ordre, await goute(ordre, R.syllabes, Y), R); su = [...su, ...syl]; if (syl.length >= R.bons && M.every((m) => MOTS[m].syl.every((y) => su.includes(y)))) su = [...su, ...await lit(M)]; }
  const jour = jourDe(); su.forEach((q) => { gagne(q); metFiche(q, sautee(jour)); });
  // la place : la première chose qu'il n'a pas montrée ; les coffres sautés s'ouvrent tout seuls
  let i = 0, j = PARCOURS.findIndex((p) => ['lettre', 'syl', 'mot'].includes(p[0]) && !su.includes(p[1])); if (!su.length) j = 0; if (j < 0) j = PARCOURS.length;
  if (su.length) for (let k = 0; k < j; k++) if (['lettre', 'syl', 'mot'].includes(PARCOURS[k][0])) i = k + 1;
  E.pas = i; E.chap = PARCOURS.slice(0, i).filter((p) => p[0] === 'etape').length; if (E.chap) sons.forEach((l) => { E.tete[l] = E.chap - 1; }); E.premier = true; garde();
  if (su.length) { S.bruitage('hourra', S.fx.fete); etoile(4); anime($('#hp') || $('.affiche'), 'saute'); await dit('Bravo !'); }
}
