// maison.js — les activités sans écran, et la fiche à imprimer
import { $ } from '../outils.js';
import { E, lettres } from '../etat.js';
import { GENERALES } from './conseils.js';
import { FICHES } from './sons-parents.js';
import { imprime } from './fiche.js';
export function maison(P) {
  const L = lettres(), suite = Object.keys(FICHES).filter((q) => !L.includes(q));
  P.innerHTML = `<section class="bloc soir"><h3>La fiche de la semaine</h3><p>Une page A4 en noir et blanc : ${L.length ? 'les sons rencontrés, des syllabes, des mots, deux phrases' : 'elle se remplira dès la première séance'}, et une activité.</p><p><button id="mI">Imprimer la fiche</button></p></section>
   <h3>Deux minutes, sans rien préparer</h3><ul class="acts">${GENERALES.map((g) => `<li><b>${g.titre}</b><p>${g.texte}</p></li>`).join('')}</ul>
   <h3>${L.length ? 'Pour les sons déjà rencontrés' : 'Un jeu par son'}</h3>${L.length ? `<ul class="acts">${L.map((q) => `<li><b class="lettre">${q}</b><p>${FICHES[q].jeu}</p></li>`).join('')}</ul>` : ''}
   <details${L.length ? '' : ' open'}><summary>Les autres sons, pour les curieux</summary><ul class="acts">${suite.map((q) => `<li><b class="lettre">${q}</b><p>${FICHES[q].jeu}</p></li>`).join('')}</ul></details>`;
  $('#mI').onclick = () => imprime(E);
}
