// methode.js — pourquoi le jeu fait ainsi, et ce qu'il ne fait pas
const POURQUOI = [
  ['Des sons, pas des noms de lettres', 'La créature dit « ssss », jamais « esse ». C’est le son qui sert à lire « sa ».'],
  ['Des sons liés', 'L’enfant glisse son doigt et les sons se fondent, sans silence. Tenir et lier les sons aide plus que les séparer, même pour des mots nouveaux (Gonzalez-Frey et Ehri, 2020).'],
  ['Rien d’illisible', 'Chaque mot ne contient que des sons déjà rencontrés. L’enfant déchiffre au lieu de deviner. Les repères du CP demandent la même chose.'],
  ['Des mots inventés', '« Vrai ou Zinzin » vérifie qu’il lit vraiment : un mot inventé ne se devine pas. L’idée vient du logiciel ELAN, essayé avec 975 enfants de CP (Potier Watkins et ses collègues).'],
  ['Des rappels qui s’espacent', 'Ce qui est réussi revient après 1, 3, 7, 21 puis 60 jours. Ce qui est raté revient tout de suite. Le principe est bien établi ; ces délais précis sont notre choix.'],
  ['Un nouveau son à la fois', 'Après les trois premiers, un seul par séance, et seulement si les précédents tiennent.'],
  ['Dix minutes, puis dodo', 'Entre 3 et 6 ans, l’écran doit rester exceptionnel, de qualité et accompagné, selon le ministère de la Santé. Le jeu s’arrête donc de lui-même.'],
  ['Pas de points à collectionner', 'Une récompense promise peut réduire l’envie de continuer, une surprise non (Deci, Koestner et Ryan, 1999). Les chapeaux restent des surprises.'],
];
const PAS = ['Il n’entend pas l’enfant : il ne peut pas dire si un son est bien prononcé.', 'Il ne fait pas tracer les lettres.', 'Il ne couvre pour l’instant que six sons et leurs premiers mots.', 'Il ne remplace ni l’école, ni une histoire lue ensemble, ni un avis professionnel.', 'Il n’envoie rien : ni réponse, ni voix, ni prénom.'];
export function methode(P) {
  P.innerHTML = `<h3>Pourquoi le jeu fait ainsi</h3><ul class="acts">${POURQUOI.map(([t, x]) => `<li><b>${t}</b><p>${x}</p></li>`).join('')}</ul><h3>Ce qu’il ne fait pas</h3><ul class="puces">${PAS.map((x) => `<li>${x}</li>`).join('')}</ul>
   <h3>Les sources</h3><ul class="puces"><li>Gonzalez-Frey et Ehri, « Connected Phonation Is More Effective than Segmented Phonation », Scientific Studies of Reading, 2020</li><li>Potier Watkins, Caporal, Merville, Kouider et Dehaene, « Accelerating Reading Acquisition and Boosting Comprehension with a Cognitive Science Based Tablet Training », unicog.org</li><li>Deci, Koestner et Ryan, méta-analyse sur les récompenses et la motivation, 1999</li><li>Repères de progression du CP, académie de Lille, 2025</li></ul>
   <p class="mini">Les seuils du jeu viennent de ces repères et du bon sens, pas d’une mesure sur votre enfant. Vous le connaissez mieux que lui.</p>`;
}
