// banque.js — quelle voix enregistrée pour quelle phrase. Un fichier absent n'arrête rien : l'appareil lit la phrase à la place.
const conte = ['Bienvenue sur l’île des Sonimaux !', 'Écoute ce cri.', 'Touche les buissons. Qui crie pareil ?', 'C’est l’abeille ! Voici sa lettre.', 'C’est l’iguane ! Voici sa lettre.', 'C’est l’otarie ! Voici sa lettre.', 'C’est le serpent ! Voici sa lettre.', 'C’est la limace ! Voici sa lettre.', 'C’est le mouton ! Voici sa lettre.',
  'Ses lettres s’envolent ! Éclate seulement celles qui font…', 'Bravo, tu les as toutes !', 'Bravo !', 'Oui !', 'Super !', 'Bien écouté !', 'Incroyable !', 'Waouh, quelle oreille !',
  'Pousse-le doucement vers son copain, et écoute.', 'Toc toc toc ! Tape sur l’œuf !', 'Emmène-le jusqu’à la pomme, et lis avec moi.', 'Emmène-le jusqu’à la pomme, et lis.', 'Emmène-le jusqu’à la pomme, et lis le mot.', 'Gobe-Tout a faim ! Donne-lui ce qu’il demande.', 'Un mot magique ! Lis-le, et quelque chose va tomber du ciel.',
  'Un ami !', 'Un lama !', 'Un solo de guitare !', 'Il s’est échappé ! Rappelle-le.', 'Lis le mot, puis touche la bonne image.', 'Choisis deux Sonimaux, et mélange-les !', 'Oh ! À l’envers, il marche à reculons.', 'Un géant !', 'Pouf ! Ces deux-là ne font pas de syllabe.',
  'Bravo ! Étape réussie. Tu peux t’arrêter là, ou continuer.', 'Bravo ! Tu as attrapé tous les Sonimaux, et tu sais lire trois mots !', 'Bravo ! Tout le monde est content de t’avoir revu.', 'Un coffre ! Tape dessus pour l’ouvrir !', 'Un nouveau chapeau !', 'Hé ! Une chaussette ?', 'Beurk, un vieux caleçon !', 'Un canard ? Mais qu’est-ce que tu fais là ?', 'Oh non ! Il a craché partout ! Nettoie l’écran, vite !', 'Gros câlin !'];
export const DIT = Object.fromEntries(conte.map((t, i) => [t, 'c' + String(i + 1).padStart(2, '0')]));
Object.assign(DIT, { 'ça': 'y-sa', si: 'y-si', seau: 'y-so', la: 'y-la', lit: 'y-li', 'l’eau': 'y-lo', ma: 'y-ma', mie: 'y-mi', mot: 'y-mo', ami: 'y-ami', lama: 'y-lama', solo: 'y-solo' });
// le monstre et les créatures : leurs répliques, dans l'ordre des fichiers g1… et p-a1…
export const MONSTRE = ['J’ai FAIM !', 'Miam miam miam !', 'Encore !', 'Beurk ! Ça pique !', 'Pouah ! C’est pas ça !', 'Oh, pardon !', 'Hic ! Hic ! J’ai le hoquet !', 'Ho ho ho ! Mon ventre fait la fête !'];
MONSTRE.forEach((t, i) => { DIT[t] = 'g' + (i + 1); });
export const PERSO = {
  a: ['Aaah ! Ça chatouille !', 'J’ai avalé un pot de miel. Tout entier !', 'Attention, je décolle !'],
  i: ['Hi hi ! Pas sous les bras !', 'Je suis très, très chic.', 'Regarde, je fais semblant d’être une feuille.'],
  o: ['Oh oh oh ! Encore !', 'Tu as du poisson ? Non ? Bon, un ballon, alors !', 'Regarde, sans les mains !'],
  s: ['Hi hi ! Ça chatouille tout mon corps, et il est long !', 'Chut. Je suis un spaghetti.', 'Oh non, j’ai fait un nœud !'],
  l: ['J’arrive… Attends-moi… J’arrive…', 'Je fais la course. Je crois que je gagne.', 'Ho… ho… ho… Ça glisse !'],
  m: ['Mais ! Qui a pris mon pull ?', 'Mmh, j’ai mangé un nuage. C’était bon.', 'Arrête, tu vas me décoiffer !'],
};
for (const l in PERSO) PERSO[l].forEach((t, i) => { DIT[t] = `p-${l}${i + 1}`; });
// les petites bêtes parlent un peu plus aigu et plus vite, comme dans un dessin animé
export const VITESSE = { g: .92, 'p-a': 1.22, 'p-i': 1.12, 'p-o': 1.14, 'p-s': 1.16, 'p-l': .94, 'p-m': 1.06 };
