// reglages.js — profils, séances, volumes, mode calme, écriture, départ, sauvegarde, effacer
import { S, $, $$, regle, derniere } from '../outils.js';
import { PARCOURS, TOUT } from '../contenu.js';
import { E, garde, profils, change, ajoute, efface, PROFILS_MAX, aSauver, noteSauvegarde, verifie, remet, commenceA, sauvee, jourDe } from '../etat.js';
import { sautee } from '../revision.js';
import { bete, NOMS } from '../dessins.js';
import { sur, quand } from './commun.js';
import { pluriel } from './conseils.js';
let attend = null, sur1 = false; // un fichier lu, qui attend un oui ; une première demande d'effacement
const choix = (id, titre, T, v, aide = '') => `<fieldset data-r="${id}"><legend>${titre}</legend>${aide ? `<p class="mini">${aide}</p>` : ''}<div class="bt">${T.map(([x, t]) => `<button data-v="${x}" aria-pressed="${x === v}">${t}</button>`).join('')}</div></fieldset>`;
const son = (id, titre) => `<label class="glisse">${titre}<input type="range" min="0" max="1" step=".1" value="${E.regl[id]}" data-vol="${id}"><output>${E.regl[id] ? Math.round(E.regl[id] * 10) + ' sur 10' : 'Coupé'}</output></label>`;
function telecharge() {
  const u = URL.createObjectURL(new Blob([aSauver(S.voixEnTexte())], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = `sonimaux-${jourDe()}.json`; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); noteSauvegarde();
}
export function reglages(P, { msg = '', vers = '' }, va) {
  const dit = (m, v = 'sauvegarde') => va('reglages', { msg: m, vers: v }), L = PARCOURS.filter((p) => p[0] === 'lettre').map((p) => p[1]), T = profils(), ici = L.find((l) => PARCOURS.findIndex((p) => p[0] === 'lettre' && p[1] === l) >= E.pas) || '';
  P.innerHTML = `<h3>Qui joue ?</h3><div class="profils">${T.map((p) => `<button data-id="${sur(p.id)}" aria-pressed="${p.id === E.id}"><span class="mini-bete">${bete(p.animal)}</span>${sur(p.nom || 'Sans prénom')}</button>`).join('')}${T.length < PROFILS_MAX ? '<button id="rP">Ajouter un enfant</button>' : ''}</div>
   <div class="deux"><label class="champ">Prénom, facultatif<input type="text" id="rN" maxlength="20" autocomplete="off" value="${sur(E.nom)}"></label>${choix('genre', 'Les phrases disent', [['', 'Votre enfant'], ['elle', 'Elle'], ['il', 'Il']], E.genre)}</div>
   <fieldset data-r="animal"><legend>Son animal</legend><div class="bt animaux">${TOUT.map((l) => `<button data-v="${l}" aria-pressed="${E.animal === l}" aria-label="${NOMS[l]}">${bete(l)}</button>`).join('')}</div></fieldset>
   <h3>Les séances</h3><div class="deux">${choix('duree', 'Durée d’une séance', [[5, '5 min'], [10, '10 min'], [15, '15 min']], E.regl.duree)}${choix('parJour', 'Séances par jour', [[1, '1'], [2, '2'], [0, 'Sans limite']], E.regl.parJour)}</div>
   <label class="champ">Commencer à<select id="rC"><option value="">La place actuelle${ici ? `, avant « ${ici} »` : ', tout est découvert'}</option>${L.map((l) => `<option value="${l}">le son ${l}</option>`).join('')}</select></label><p class="mini">Les sons d’avant sont marqués connus. Ils reviendront une fois, pour vérifier.</p>
   <h3>Le son et l’image</h3>${son('musique', 'Musique')}${son('bruits', 'Bruitages')}${son('voix', 'Voix')}<p class="mini">Pas de son ? Montez le volume de l’appareil pendant que le jeu parle, puis coupez le mode silencieux dans le centre de contrôle de l’iPad, et vérifiez qu’aucun casque Bluetooth n’est connecté.</p>
   <div class="deux">${choix('calme', 'Mode calme', [['null', 'Comme l’appareil'], ['true', 'Oui'], ['false', 'Non']], String(E.regl.calme), 'Sans secousses, sans confettis, sans bruit fort.')}${choix('capitales', 'Écriture', [['false', 'Script'], ['true', 'Script et capitales']], String(E.regl.capitales), 'Les capitales s’ajoutent aux lettres apprises.')}</div>
   <h3 id="sauvegarde">La sauvegarde</h3><p>Tout reste dans ce navigateur : aucun compte, aucune mesure d’audience, aucun envoi. Vider le navigateur efface tout, d’où la sauvegarde. ${sauvee() ? `La dernière date d’${/^\d/.test(quand(sauvee())) ? 'il y a quelque temps, le ' : ''}${quand(sauvee())}.`.replace('d’hier', 'd’hier') : ''}</p>
   <p class="bt"><button id="rS">Télécharger une sauvegarde</button><label>Reprendre un fichier<input type="file" id="rF" accept="application/json,.json"></label></p><p id="rMsg" role="status" class="avis">${vers === 'sauvegarde' ? msg : ''}</p>
   ${attend ? `<div class="note"><p>Ce fichier${attend.fait ? ` du ${sur(quand(attend.fait).replace(/^aujourd’hui$/, 'jour').replace(/^hier$/, 'jour d’avant'))}` : ''} contient ${pluriel(attend.partie.profils.length, 'profil')}${attend.voix.length ? ` et ${pluriel(attend.voix.length, 'son enregistré')}` : ''}. Il remplacera la partie et les voix de cet appareil.</p><p class="bt"><button id="rOui">Remplacer</button><button id="rNon">Garder ce qui est ici</button></p></div>` : ''}
   <h3 id="effacer">Effacer</h3>${sur1 ? `<div class="note"><p>Effacer l’avancée de ${sur(E.nom || 'ce profil')} ? Une sauvegarde permet de revenir en arrière.</p><p class="bt"><button id="rS2">Télécharger une sauvegarde</button><button id="rE2" class="danger">Oui, effacer</button><button id="rE3">Annuler</button></p></div>` : `<p class="bt"><button id="rE">Effacer ce profil</button></p>`}<p role="status" class="avis">${vers === 'effacer' ? msg : ''}</p>
   <p class="mini">Version 9${derniere ? ' · dernier souci : ' + sur(derniere) : ''}</p>`;
  const refait = (f) => () => { f(); garde(); regle(); va('reglages'); };
  const clic = (s, f) => { const x = $(s, P); if (x) x.onclick = f; };
  $$('.profils [data-id]', P).forEach((b) => { b.onclick = refait(() => { sur1 = false; change(b.dataset.id); }); }); clic('#rP', refait(ajoute));
  $('#rN').oninput = (e) => { E.nom = e.target.value.trim().slice(0, 20); garde(); };
  $$('fieldset[data-r]', P).forEach((F) => { const r = F.dataset.r; $$('button', F).forEach((b) => { b.onclick = () => { const v = b.dataset.v; refait(() => { if (r === 'genre' || r === 'animal') E[r] = v; else E.regl[r] = ['calme', 'capitales'].includes(r) ? JSON.parse(v) : +v; })(); $(`[data-r="${r}"] [data-v="${v}"]`).focus(); }; }); });
  $$('[data-vol]', P).forEach((i) => { i.oninput = () => { E.regl[i.dataset.vol] = +i.value; regle(); i.nextElementSibling.textContent = +i.value ? Math.round(i.value * 10) + ' sur 10' : 'Coupé'; }; i.onchange = () => { garde(); S.reveille(); if (i.dataset.vol === 'voix') S.parle('Bravo !'); else if (i.dataset.vol === 'bruits') S.bruitage('rebond', S.fx.boing); }; });
  $('#rC').onchange = (e) => { if (e.target.value) { commenceA(e.target.value, sautee); $('#parents').close(); } };
  clic('#rS', () => { telecharge(); dit('Sauvegarde téléchargée. Rangez-la où vous voulez.'); }); clic('#rS2', telecharge);
  $('#rF').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; attend = null; try { const x = verifie(await f.text()); try { x.voix = S.lisVoix(x.voix); } catch (z) { throw new Error('Les voix de cette sauvegarde sont abîmées. Rien n’a changé.'); } attend = x; dit(''); $('#rOui').focus(); } catch (z) { dit(z.message); } };
  clic('#rOui', async () => { const x = attend; attend = null; remet(x.partie); await S.remetVoix(x.voix); regle(); dit('C’est repris. Tout est revenu comme avant.'); }); clic('#rNon', () => { attend = null; dit('Rien n’a changé.'); });
  clic('#rE', () => { sur1 = true; va('reglages'); $('#rE3').focus(); }); clic('#rE3', () => { sur1 = false; va('reglages'); }); clic('#rE2', () => { sur1 = false; efface(); regle(); dit('Ce profil est effacé.', 'effacer'); });
  if (vers) $('#' + vers).scrollIntoView({ block: 'start' });
}
