// parcours.js — la séance : dix minutes qui s'adaptent, puis le dodo. Le choix de l'activité est dans revision.js.
import { S, $, gen, nouvelEcran, pause, dit, pose, consigne, etoile, anime, zik, tape, points } from './outils.js';
import { MOTS, PARCOURS, DIRE, estSon } from './contenu.js';
import { E, garde, fiche, lettres, syllabes, jourDe } from './etat.js';
import { prochain, sansNeuf, nouvelleSeance, serie, dort, REGLES } from './revision.js';
import { chapeau, COFFRE } from './gags.js';
import { ile } from './ecrans/ile.js';
import { attrape } from './ecrans/chasse.js';
import { fusion, glisseSeule } from './ecrans/fusion.js';
import { revise } from './ecrans/gobe.js';
import { invoque, lisEtTrouve } from './ecrans/mot.js';
import { troupe, phrase, phraseAuChoix } from './ecrans/phrase.js';
import { vraiOuZinzin } from './ecrans/zinzin.js';
import { premierJour } from './ecrans/premier.js';
import { dodo } from './ecrans/dodo.js';

/** L'île dort-elle, en ce moment ? */
export const endormie = () => dort({ seances: E.seances, jour: jourDe(), heure: Date.now(), parJour: E.regl.parJour, reveil: E.reveil });
/* le temps de jeu, jamais montré à l'enfant : il s'arrête quand la page est cachée ou que personne ne touche depuis 45 secondes */
let joueEn = -1, geste = Date.now(), vu = Date.now(); addEventListener('pointerdown', () => { geste = Date.now(); }, true);
setInterval(() => { const t = Date.now(), d = Math.min(t - vu, 15000); vu = t; if (joueEn === gen && E.cours && !document.hidden && t - geste < 45000) E.cours.min += d / 60000; }, 500);
const auBout = () => !!E.cours && E.regl.duree - E.cours.min <= REGLES.seance.dodo * .6;

const JEUX = {
  lettre: async (l) => { await attrape(l); E.cours.nouveau.push(l); }, syl: fusion, mot: invoque, lis: lisEtTrouve, troupe, phrase: (v) => phrase(phraseAuChoix(v)), zinzin: vraiOuZinzin, etape: coffre,
  jeu: (n, x) => revise(n, { facile: x.facile, fini: auBout }), glisse: async () => { for (const q of serie(syllabes(), fiche, Math.min(2, syllabes().length), jourDe())) await glisseSeule(q); },
};
/** Ce qu'on garde d'une séance. */
export const range = (s) => { const x = { ...s, min: Math.round(s.min * 10) / 10 }; for (const k of ['faits', 'facile', 'rates']) delete x[k]; return x; };
export async function joue() {
  if (endormie()) return ile(); nouvelEcran(); const g = gen, jour = jourDe(); $('#bIle').hidden = false; zik(false); S.prechauffe(['boum', 'rot', 'croque', 'rire']);
  if (E.cours && E.cours.jour !== jour) { if (E.cours.total) { E.seances = [...E.seances, range(E.cours)].slice(-REGLES.gardees); } E.cours = null; } // une séance laissée en plan un autre jour compte, sans suite
  if (!E.cours) E.cours = nouvelleSeance(jour); joueEn = g; geste = vu = Date.now(); garde();
  if (!E.premier) { await dit('Bienvenue sur l’île des Sonimaux !'); points(); await premierJour(); E.cours.faits.push('premier'); garde(); }
  while (g === gen) {
    points(); const x = prochain({ P: PARCOURS, pas: E.pas, vus: E.eu, sons: lettres(), revisables: E.eu.filter((q) => estSon(q) || DIRE[q]), mots: E.eu.filter((q) => MOTS[q]), fiches: fiche, s: E.cours, jour, duree: E.regl.duree, creux: sansNeuf(E.seances) });
    if (x.k === 'dodo') return dodo();
    E.cours.facile = false; await JEUX[x.k](x.v, x); if (x.pas !== undefined) E.pas = x.pas + 1; E.cours.faits.push(x.k); garde();
  }
}
async function coffre(n) {
  consigne(null); if (E.chap >= n) return; pose(`<button class="tresor" id="tresor" aria-label="un coffre">${COFFRE}</button>`, 'coffrew'); const c = $('#tresor'); dit('Un coffre ! Tape dessus pour l’ouvrir !');
  await tape(c, 3, (k) => { anime(c, 'secoue', 400); if (k < 3) S.fx.tap(); else { c.classList.add('ouvert'); S.bruitage('coffre', S.fx.eclot); } });
  E.chap = n; lettres().forEach((l) => { E.tete[l] = n - 1; }); garde(); const h = document.createElement('div'); h.className = 'sorti'; h.innerHTML = chapeau(n - 1); c.append(h); S.bruitage('hourra', S.fx.fete); etoile(4); await pause(700); await dit('Un nouveau chapeau !'); await pause(300);
}
