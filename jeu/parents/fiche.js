// fiche.js — une page A4 en noir et blanc, imprimée par le navigateur
import { $ } from '../outils.js';
import { MONDES, DIRE, MOTS, estSon } from '../contenu.js';
import { fiche, jourDe } from '../etat.js';
import { obstacle, motsDe } from '../graphemes.js';
import { bete, ecrit } from '../dessins.js';
import { conseil } from './conseils.js';
import { sur, quand } from './commun.js';
/** Ce qui va sur la fiche : seulement ce que l'enfant peut lire. */
export function choisit(p) {
  const S = p.eu.filter(estSon), sol = S.filter((q) => (fiche(q) || {}).solide), lisible = (m) => S.length > 0 && !obstacle(m, S), W = MONDES.flatMap((m) => m.mots).filter(lisible);
  return { titre: sol.length >= 2 ? 'Les sons solides' : 'Les sons rencontrés', sons: sol.length >= 2 ? sol : S, syllabes: p.eu.filter((q) => DIRE[q]).slice(0, 10), mots: [...W.filter((m) => !p.eu.includes(m)), ...W.filter((m) => p.eu.includes(m) && MOTS[m])].slice(0, 5), phrases: MONDES.flatMap((m) => m.phrases).filter((f) => motsDe(f).every(lisible)).slice(0, 2) };
}
export function imprime(p) {
  $('#papier')?.remove(); const c = choisit(p), k = conseil(p, jourDe()), d = document.createElement('section'); d.id = 'papier';
  d.innerHTML = `<header><h1>Les Sonimaux${p.nom ? ', la fiche de ' + sur(p.nom) : ''}</h1><p>${quand(jourDe()) === 'aujourd’hui' ? new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</p></header>
   ${c.sons.length ? `<h2>${c.titre}</h2><div class="p-sons">${c.sons.slice(0, 8).map((q) => `<figure>${bete(q)}<figcaption>${ecrit(q).svg}</figcaption></figure>`).join('')}</div>` : '<p>La fiche se remplira après la première séance.</p>'}
   ${c.syllabes.length ? `<h2>Des syllabes, un doigt dessous</h2><div class="p-mots">${c.syllabes.map((q) => ecrit(q).svg).join('')}</div>` : ''}
   ${c.mots.length ? `<h2>Des mots</h2><div class="p-mots">${c.mots.map((q) => ecrit(q).svg).join('')}</div>` : ''}
   ${c.phrases.length ? `<h2>Des phrases à jouer</h2><div class="p-phrases">${c.phrases.map((q) => ecrit(q).svg).join('')}</div>` : ''}
   <h2>Cette semaine : ${sur(k.titre.toLowerCase())}</h2><p>${sur(k.texte)}</p>`;
  document.body.append(d); addEventListener('afterprint', () => d.remove(), { once: true }); window.print();
}
