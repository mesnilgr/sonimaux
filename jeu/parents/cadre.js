// cadre.js — le coin des parents : voix, avancée, étapes
import { S, $, $$, nouvelEcran, ecritSeul, zik, derniere } from '../outils.js';
import { SONS, TOUT, MOTS, DIRE, PARCOURS, ETAPES, LIRE, PHRASES } from '../contenu.js';
import { E, garde, a, fiche, recommence } from '../etat.js';
import { ecrit, TRAIT } from '../dessins.js';
import { ile } from '../ecrans/ile.js';
import { endormie } from '../parcours.js';
const D = $('#parents'); let sur = false;
// L'application Claude (téléphone, tablette) n'ouvre jamais le micro aux pages : inutile d'y montrer un bouton qui échoue.
const UA = navigator.userAgent, APPLI = !!window.claude && (/; wv\)/.test(UA) || (/iPhone|iPad|Macintosh/.test(UA) && navigator.maxTouchPoints > 1 && !/Safari\//.test(UA)));
const memo = (v) => { try { if (v) sessionStorage.setItem('sonimaux.micro', v); else { const x = sessionStorage.getItem('sonimaux.micro'); sessionStorage.removeItem('sonimaux.micro'); return x; } } catch (e) { /* rien */ } return null; };
function parents(msg = '', ou = '') {
  const etat = (q) => { const s = fiche(q); return !a(q) ? 'pas encore vu' : !s ? 'découvert' : `${s.ok} fois juste du premier coup, ${s.rate} fois à revoir`; };
  D.innerHTML = `<div class="tete"><h2>Coin des parents</h2><button id="pX" class="lien">Fermer</button></div>
   <p>Prêtez votre voix aux Sonimaux : tenez chaque son deux secondes, sans ajouter de « e » à la fin. Sans enregistrement, le jeu utilise ses propres voix.</p>${APPLI ? '<p class="note"><b>Ici, l’application Claude bloque le micro.</b> Enregistrez vos sons une seule fois sur un ordinateur, ou dans Chrome ou Safari, avec le même compte : ils arriveront ici tout seuls.</p>' : ''}
   <ul class="voix">${TOUT.map((l) => `<li><b style="color:${TRAIT[l]}">${ecrit(l).svg}</b><span>${SONS[l].aide}<small>${S.aVoix(l) ? 'Votre voix' : 'Voix du jeu'}</small></span><span class="bt">${APPLI ? '' : `<button data-e="${l}">Enregistrer</button>`}<button data-j="${l}">Écouter</button>${S.aVoix(l) ? `<button data-o="${l}">Effacer</button>` : ''}<label>Fichier<input type="file" accept="audio/*" data-f="${l}" id="f-${l}"></label></span><em class="avis" role="status">${ou === l ? msg : ''}</em></li>`).join('')}</ul>
   <p id="pMsg" role="status">${ou ? '' : msg}</p><p class="mini">${S.suitCompte() ? 'Vos sons suivent votre compte Claude et restent privés. La partie reste sur cet appareil.' : 'Les sons et la partie restent sur cet appareil.'}</p>
   <h3>Où en est l’enfant</h3><ul class="bilan">${[...TOUT, ...Object.keys(DIRE), ...Object.keys(MOTS).filter((q) => LIRE || q !== 'salami' && q !== 'sol'), ...(LIRE ? PHRASES.map((p) => p.texte) : [])].map((q) => `<li class="${a(q) ? 'vu' : ''}"><b>${q}</b> ${etat(q)}</li>`).join('')}</ul>
   <h3>Les séances</h3><p>${endormie() ? 'La séance du jour est faite : l’île dort.' : `Une séance dure ${E.regl.duree} minutes, puis l’île s’endort.`}</p><p class="bt">${endormie() ? '<button id="pV">Réveiller l’île</button>' : ''}${[5, 10, 15].map((n) => `<button data-d="${n}" aria-pressed="${E.regl.duree === n}">${n} minutes</button>`).join('')}</p><p class="bt">${[[1, 'Une par jour'], [2, 'Deux par jour'], [0, 'Sans limite']].map(([n, t]) => `<button data-n="${n}" aria-pressed="${E.regl.parJour === n}">${t}</button>`).join('')}</p>
   <p class="bt"><button id="pM">Musique : ${E.mus === false ? 'non' : 'oui'}</button></p>
   <h3>Aller à une étape</h3><p class="bt">${Array.from({ length: ETAPES }, (_, i) => i + 1).map((n) => `<button data-s="${n}">Étape ${n}</button>`).join('')}</p>
   <p class="mini">Version 7${derniere ? ' · dernier souci : ' + derniere.replace(/[<&]/g, ' ') : ''}</p>
   <h3>Recommencer</h3><p class="bt"><button id="pR">${sur ? 'Oui, effacer la partie' : 'Effacer la partie'}</button></p>`;
  $('#pX').onclick = () => D.close(); $('#pM').onclick = () => { E.mus = E.mus === false; garde(); zik(false); parents(); };
  if ($('#pV')) $('#pV').onclick = () => { E.reveil = Date.now(); garde(); D.close(); }; $$('[data-d]', D).forEach((b) => { b.onclick = () => { E.regl.duree = +b.dataset.d; garde(); parents(); }; }); $$('[data-n]', D).forEach((b) => { b.onclick = () => { E.regl.parJour = +b.dataset.n; garde(); parents(); }; });
  $$('[data-j]', D).forEach((b) => { b.onclick = () => { S.reveille(); S.cri(b.dataset.j, 1400); }; });
  $$('[data-o]', D).forEach((b) => { b.onclick = async () => { await S.oublie(b.dataset.o); parents('Son effacé.'); }; });
  $$('[data-e]', D).forEach((b) => { b.onclick = async () => {
    const l = b.dataset.e, avis = $('.avis', b.closest('li')); $$('button,input', D).forEach((x) => { x.disabled = true; }); avis.textContent = 'Autorisez le micro si on vous le demande…'; memo(l);
    try { const ok = await S.enregistre(l, () => { b.classList.add('rec'); b.textContent = 'Allez-y !'; avis.textContent = `Tenez le son : ${SONS[l].aide}`; }); memo(); parents(ok ? 'C’est enregistré. Écoutez le résultat.' : 'Le son était trop court ou trop faible. Essayez encore, plus près du micro.', l); if (ok) S.cri(l, 1400); }
    catch (e) { parents(e && e.name === 'NotFoundError' ? 'Aucun micro trouvé sur cet appareil.' : 'Le micro est refusé. Si vous venez de l’autoriser, touchez encore « Enregistrer ». Sinon, autorisez-le dans le navigateur ou choisissez un fichier audio.', l); setTimeout(memo, 4000); }
  }; });
  $$('[data-f]', D).forEach((i) => { i.onchange = async () => { const f = i.files[0]; if (!f) return; try { const ok = await S.importe(i.dataset.f, await f.arrayBuffer()); parents(ok ? 'Fichier ajouté.' : 'Le son du fichier est trop court ou trop faible.', i.dataset.f); if (ok) S.cri(i.dataset.f, 1400); } catch (e) { parents('Ce fichier n’a pas pu être lu.', i.dataset.f); } }; });
  $$('[data-s]', D).forEach((b) => { b.onclick = () => { const n = +b.dataset.s, d = n === 1 ? 0 : PARCOURS.findIndex((p) => p[0] === 'etape' && p[1] === n - 1) + 1; E.chap = n - 1; E.premier = true; E.reveil = Date.now(); E.cours = null; E.eu = PARCOURS.slice(0, d).filter((p) => ['lettre', 'syl', 'mot'].includes(p[0])).map((p) => p[1]); E.pas = d; garde(); D.close(); ile(); }; });
  $('#pR').onclick = () => { if (!sur) { sur = true; parents(); $('#pR').focus(); } else { sur = false; recommence(); D.close(); ile(); } };
}
// un appui long, pour que l'enfant n'y entre pas par hasard
let tenu = 0; const bp = $('#bPar');
const ouvre = () => { nouvelEcran(); S.coupe(); zik(false); $('#bave')?.remove(); sur = false; parents(); D.showModal(); };
bp.onpointerdown = () => { bp.classList.add('tient'); tenu = setTimeout(() => { bp.classList.remove('tient'); ouvre(); }, 900); };
bp.onpointerup = bp.onpointerleave = bp.onpointercancel = () => { clearTimeout(tenu); bp.classList.remove('tient'); };
bp.onclick = () => ecritSeul('Parents : gardez le doigt appuyé une seconde.'); bp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); ouvre(); } };
D.addEventListener('close', () => ile());
export const quandRecu = () => { if (D.open && !$('button:disabled', D)) parents('Vos sons sont arrivés.'); };
/** Accepter le micro recharge parfois la page : on rouvre au même endroit. */
export const reprend = () => { const l = memo(); if (l) { ouvre(); parents('Le micro vient d’être autorisé. Touchez encore « Enregistrer ».', l); } };
