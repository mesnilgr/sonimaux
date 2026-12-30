// parcours.js — la suite des écrans, les coffres et les fins d’étape
import { S, $, gen, nouvelEcran, hasard, pause, dit, pose, consigne, etoile, anime, vetu, zik, tape, points } from './outils.js';
import { troupe, phrase, phraseAuChoix } from './ecrans/phrase.js';
import { vraiOuZinzin } from './ecrans/zinzin.js';
import { MOTS, PARCOURS, FIN, ETAPES, LIRE } from './contenu.js';
import { E, garde, lettres, syllabes } from './etat.js';
import { chapeau, COFFRE } from './gags.js';
import { OBJET, ico } from './dessins.js';
import { ile } from './ecrans/ile.js';
import { attrape } from './ecrans/chasse.js';
import { fusion, glisseSeule } from './ecrans/fusion.js';
import { revise } from './ecrans/gobe.js';
import { invoque, lisEtTrouve } from './ecrans/mot.js';
export async function joue() {
  nouvelEcran(); const g = gen; $('#bIle').hidden = false; zik(false); S.prechauffe(['boum', 'rot', 'croque', 'canard', 'rire']); if (E.pas === 0) await dit('Bienvenue sur l’île des Sonimaux !');
  if (E.pas >= FIN) { await revise(6); await glisseSeule(hasard(syllabes())); await lisEtTrouve(2); if (LIRE) { await phrase(phraseAuChoix()); await vraiOuZinzin(3); } await dit('Bravo ! Tout le monde est content de t’avoir revu.'); etoile(3); await pause(900); return ile(); }
  while (E.pas < FIN && g === gen) {
    points(); const [k, v] = PARCOURS[E.pas];
    if (k === 'lettre') await attrape(v); else if (k === 'syl') await fusion(v); else if (k === 'jeu') await revise(v);
    else if (k === 'mot') await invoque(v); else if (k === 'lis') await lisEtTrouve(v);
    else if (k === 'troupe') await troupe(); else if (k === 'phrase') await phrase(phraseAuChoix(v)); else if (k === 'zinzin') await vraiOuZinzin(v);
    E.pas++; garde();
    if (k === 'etape') { await coffre(v); return etapeFinie(v); }
  }
}
async function coffre(n) {
  consigne(null); if (E.chap >= n) return; pose(`<button class="tresor" id="tresor" aria-label="un coffre">${COFFRE}</button>`, 'coffrew'); const c = $('#tresor'); dit('Un coffre ! Tape dessus pour l’ouvrir !');
  await tape(c, 3, (k) => { anime(c, 'secoue', 400); if (k < 3) S.fx.tap(); else { c.classList.add('ouvert'); S.bruitage('coffre', S.fx.eclot); } });
  E.chap = n; lettres().forEach((l) => { E.tete[l] = n - 1; }); garde(); const h = document.createElement('div'); h.className = 'sorti'; h.innerHTML = chapeau(n - 1); c.append(h); etoile(4); await pause(700); await dit('Un nouveau chapeau !'); await pause(300);
}
function etapeFinie(n) {
  consigne(null); points(); S.fx.fete(); S.bruitage('hourra'); zik(true); etoile(4); const fin = n === ETAPES, lit = n === 5;
  pose(`<div class="ronde">${[...lettres(), ...E.eu.filter((q) => MOTS[q])].map((q) => MOTS[q] ? OBJET[q] : vetu(q)).join('')}</div><h2>${lit ? 'Tu lis des phrases !' : fin ? 'Tu sais lire trois mots !' : 'Étape ' + n + ' réussie !'}</h2><div class="actions"><button id="ret" class="gros">${ico('maison')}<span>Voir l’île</span></button>${fin ? '' : `<button id="suite" class="gros bis">${ico('jouer')}<span>Encore</span></button>`}</div>`, 'fete');
  dit(lit ? 'Bravo ! Tu lis des phrases, et elles arrivent pour de vrai !' : fin ? 'Bravo ! Tu as attrapé tous les Sonimaux, et tu sais lire trois mots !' : 'Bravo ! Étape réussie. Tu peux t’arrêter là, ou continuer.');
  $('#ret').onclick = () => ile(); if (!fin) $('#suite').onclick = () => { S.fx.tap(); joue(); };
}
