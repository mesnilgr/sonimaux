// voix.js — comment dire chaque son, l'écouter, l'enregistrer
import { S, $, $$ } from '../outils.js';
import { TOUT, SONS } from '../contenu.js';
import { ecrit, TRAIT } from '../dessins.js';
import { FICHES } from './sons-parents.js';
// L'application Claude (téléphone, tablette) n'ouvre jamais le micro aux pages : inutile d'y montrer un bouton qui échoue.
const UA = navigator.userAgent, APPLI = !!window.claude && (/; wv\)/.test(UA) || (/iPhone|iPad|Macintosh/.test(UA) && navigator.maxTouchPoints > 1 && !/Safari\//.test(UA)));
export const memo = (v) => { try { if (v) sessionStorage.setItem('sonimaux.micro', v); else { const x = sessionStorage.getItem('sonimaux.micro'); sessionStorage.removeItem('sonimaux.micro'); return x; } } catch (e) { /* rien */ } return null; };
export function voix(P, { msg = '', ou = '' }, va) {
  const redit = (m, l = '') => va('voix', { msg: m, ou: l }), D = $('#parents');
  P.innerHTML = `<p>Prêtez votre voix aux Sonimaux : tenez chaque son deux secondes, sans ajouter de « e » à la fin. Vous pouvez n’en faire que quelques-uns. Sans enregistrement, le jeu utilise ses propres voix.</p>${APPLI ? '<p class="note"><b>Ici, l’application Claude bloque le micro.</b> Enregistrez vos sons une seule fois sur un ordinateur, ou dans Chrome ou Safari, avec le même compte : ils arriveront ici tout seuls.</p>' : ''}
   <p id="pMsg" role="status">${ou ? '' : msg}</p>
   <ul class="voix">${TOUT.map((l) => `<li><b class="signe" style="color:${TRAIT[l]}">${ecrit(l).svg}</b><span>${FICHES[l].bouche}<small>${FICHES[l].eviter}</small><small class="qui-voix">${S.aVoix(l) ? 'Votre voix' : 'Voix du jeu'}</small></span><span class="bt"><button data-j="${l}">Écouter</button>${APPLI ? '' : `<button data-e="${l}">Enregistrer</button>`}${S.aVoix(l) ? `<button data-o="${l}">Effacer</button>` : ''}<label>Fichier<input type="file" accept="audio/*" data-f="${l}" id="f-${l}" aria-label="Choisir un fichier audio pour ${l}"></label></span><em class="avis" role="status">${ou === l ? msg : ''}</em></li>`).join('')}</ul>
   <p class="mini">${S.suitCompte() ? 'Vos sons suivent votre compte Claude et restent privés.' : 'Vos sons restent sur cet appareil, communs à tous les profils.'} Pour les emporter ailleurs, faites une sauvegarde dans les réglages.</p>`;
  $$('[data-j]', P).forEach((b) => { b.onclick = () => { S.reveille(); S.cri(b.dataset.j, 1400); }; });
  $$('[data-o]', P).forEach((b) => { b.onclick = async () => { await S.oublie(b.dataset.o); redit('Son effacé.'); }; });
  $$('[data-e]', P).forEach((b) => { b.onclick = async () => {
    const l = b.dataset.e, avis = $('.avis', b.closest('li')); $$('button,input', D).forEach((x) => { x.disabled = true; }); avis.textContent = 'Autorisez le micro si on vous le demande…'; memo(l);
    try { const ok = await S.enregistre(l, () => { b.classList.add('rec'); b.textContent = 'Allez-y !'; avis.textContent = `Tenez le son : ${SONS[l].aide}`; }); memo(); redit(ok ? 'C’est enregistré. Écoutez le résultat.' : 'Le son était trop court ou trop faible. Essayez encore, plus près du micro.', l); if (ok) S.cri(l, 1400); }
    catch (e) { redit(e && e.name === 'NotFoundError' ? 'Aucun micro trouvé sur cet appareil.' : 'Le micro est refusé. Si vous venez de l’autoriser, touchez encore « Enregistrer ». Sinon, autorisez-le dans le navigateur ou choisissez un fichier audio.', l); setTimeout(memo, 4000); }
  }; });
  $$('[data-f]', P).forEach((i) => { i.onchange = async () => { const f = i.files[0]; if (!f) return; try { const ok = await S.importe(i.dataset.f, await f.arrayBuffer()); redit(ok ? 'Fichier ajouté.' : 'Le son du fichier est trop court ou trop faible.', i.dataset.f); if (ok) S.cri(i.dataset.f, 1400); } catch (e) { redit('Ce fichier n’a pas pu être lu.', i.dataset.f); } }; });
}
