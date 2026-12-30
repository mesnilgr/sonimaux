// aujourdhui.js — une phrase, une activité, la dernière séance. Tient sans défiler sur une tablette.
import { $ } from '../outils.js';
import { E, garde, jourDe, sauvee } from '../etat.js';
import { endormie } from '../parcours.js';
import { conseil, resume, pluriel } from './conseils.js';
import { sur, quand } from './commun.js';
const liste = (t) => (t.length < 2 ? t.join('') : t.slice(0, -1).join(', ') + ' et ' + t.at(-1));
export function aujourdhui(P, _, va) {
  const c = conseil(E, jourDe()), s = E.seances.at(-1), aime = Object.entries(E.aime).sort((x, y) => y[1] - x[1])[0], dort = endormie();
  P.innerHTML = `<section class="bloc grand"><h3>Où on en est</h3><p class="phrase">${sur(resume(E))}</p><p>${sur(c.phrase)}</p></section>
   <section class="bloc soir"><h3>Ce soir, deux minutes sans écran</h3><p class="titre-act">${sur(c.titre)}</p><p>${sur(c.texte)}</p></section>
   <section class="bloc"><h3>La dernière séance</h3>${s ? `<dl><dt>Quand</dt><dd>${quand(s.jour)}, ${Math.max(1, Math.round(s.min))} min</dd><dt>Nouveau</dt><dd>${s.nouveau.length ? pluriel(s.nouveau.length, 'son').replace(/^1 son$/, 'Le son').replace(/^\d+ sons$/, 'Les sons') + ' ' + liste(s.nouveau) : 'Rien de neuf : on a consolidé'}</dd><dt>Difficile</dt><dd>${s.dur && s.dur.length ? sur(liste(s.dur.slice(0, 4))) : 'Rien de particulier'}</dd>${aime ? `<dt>Préféré sur l’île</dt><dd>${sur(aime[0])}</dd>` : ''}</dl>` : '<p>Aucune séance pour l’instant. Elle apparaîtra ici.</p>'}</section>
   ${dort || E.seances.length >= 5 && !sauvee() ? `<p class="ligne">${dort ? 'L’île dort jusqu’à la prochaine séance. <button id="pV">Réveiller l’île</button>' : ''}${E.seances.length >= 5 && !sauvee() ? '<button id="pSauve">Faire une sauvegarde</button>' : ''}</p>` : ''}`;
  if (dort) $('#pV').onclick = () => { E.reveil = Date.now(); garde(); $('#parents').close(); };
  if ($('#pSauve')) $('#pSauve').onclick = () => va('reglages', { vers: 'sauvegarde' });
}
