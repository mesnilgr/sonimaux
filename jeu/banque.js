// banque.js — quelle voix enregistrée pour quelle phrase. Un fichier absent n'arrête rien : l'appareil lit la phrase à la place.
const conte = ['Bienvenue sur l’île des Sonimaux !', 'Écoute ce cri.', 'Touche les buissons. Qui crie pareil ?', 'C’est l’abeille ! Voici sa lettre.', 'C’est l’iguane ! Voici sa lettre.', 'C’est l’otarie ! Voici sa lettre.', 'C’est le serpent ! Voici sa lettre.', 'C’est la limace ! Voici sa lettre.', 'C’est le mouton ! Voici sa lettre.',
  'Ses lettres s’envolent ! Éclate seulement celles qui font…', 'Bravo, tu les as toutes !', 'Bravo !', 'Oui !', 'Super !', 'Bien écouté !', 'Incroyable !', 'Waouh, quelle oreille !',
  'Pousse-le doucement vers son copain, et écoute.', 'Toc toc toc ! Tape sur l’œuf !', 'Emmène-le jusqu’à la pomme, et lis avec moi.', 'Emmène-le jusqu’à la pomme, et lis.', 'Emmène-le jusqu’à la pomme, et lis le mot.', 'Gobe-Tout a faim ! Donne-lui ce qu’il demande.', 'Un mot magique ! Lis-le, et quelque chose va tomber du ciel.',
  'Un ami !', 'Un lama !', 'Un solo de guitare !', 'Il s’est échappé ! Rappelle-le.', 'Lis le mot, puis touche la bonne image.', 'Choisis deux Sonimaux, et mélange-les !', 'Oh ! À l’envers, il marche à reculons.', 'Un géant !', 'Pouf ! Ces deux-là ne font pas de syllabe.',
  'Bravo ! Étape réussie. Tu peux t’arrêter là, ou continuer.', 'Bravo ! Tu as attrapé tous les Sonimaux, et tu sais lire trois mots !', 'Bravo ! Tout le monde est content de t’avoir revu.', 'Un coffre ! Tape dessus pour l’ouvrir !', 'Un nouveau chapeau !', 'Hé ! Une chaussette ?', 'Beurk, un vieux caleçon !', 'Un canard ? Mais qu’est-ce que tu fais là ?', 'Oh non ! Il a craché partout ! Nettoie l’écran, vite !', 'Gros câlin !'];
export const DIT = Object.fromEntries(conte.map((t, i) => [t, 'c' + String(i + 1).padStart(2, '0')]));
Object.assign(DIT, { 'ça': 'y-sa', si: 'y-si', seau: 'y-so', la: 'y-la', lit: 'y-li', 'l’eau': 'y-lo', ma: 'y-ma', mie: 'y-mi', mot: 'y-mo', ami: 'y-ami', lama: 'y-lama', solo: 'y-solo' });
// le théâtre des phrases et les Zinzins : clip → texte, dans l'ordre
const range = (ids, t) => ids.split(' ').forEach((id, i) => { DIT[t[i]] = id; });
range('n-malo n-milo n-lola n-phrase n-qui n-quoi n-relis n-fin5', ['Voici Malo ! Il est énorme, et il se cogne partout.', 'Voici Milo ! Il est minuscule, et il fait des grosses bêtises.', 'Voici Lola ! Elle est très haute, et très, très chic.', 'Une phrase magique ! Lis-la, et elle arrive pour de vrai.', 'Qui fait ça ? Touche-le !', 'Et qu’est-ce qui arrive ?', 'Écoute bien, et regarde encore.', 'Bravo ! Tu lis des phrases, et elles arrivent pour de vrai !']);
range('n-zinzin n-ou n-vrai n-faux n-existe n-invente n-salami n-sol', ['Un vrai mot, ou un mot zinzin ? Lis-le bien !', 'S’il existe, au musée ! S’il est inventé, au zoo !', 'Oui, ça existe ! Au musée !', 'Ce mot n’existe pas ! C’est un Zinzin !', 'Celui-là existe pour de vrai.', 'Celui-là, on l’a inventé !', 'Un salami géant !', 'Le sol ! Attention, il bouge !']);
range('n-montre n-dodo n-nuit n-chut', ['Montre à Gobe-Tout ce que tu sais déjà !', 'Oh, tout le monde bâille ! C’est l’heure du dodo.', 'Bonne nuit, les Sonimaux ! À la prochaine fois.', 'Chut ! Ils dorment.']);
range('h-malo-mal h-milo-mal h-lola-mal h-malo-milo h-malo-lola h-milo-malo h-milo-lola h-lola-malo h-lola-milo', ['Malo a mal.', 'Milo a mal.', 'Lola a mal.', 'Malo a sali Milo.', 'Malo a sali Lola.', 'Milo a sali Malo.', 'Milo a sali Lola.', 'Lola a sali Malo.', 'Lola a sali Milo.']);
range('y-salami y-sol y-lomi y-simol y-oslam y-lamo y-solmi y-molam', ['salami', 'sol', 'lomi', 'simol', 'oslam', 'lamo', 'solmi', 'molam']);
range('q-malo1 q-malo2 q-malo3 q-malo4 q-malo5', ['Salut ! Moi, c’est Malo !', 'Hein ? Moi ?', 'Aïe, aïe, aïe !', 'Oh non ! Mes beaux poils !', 'Ho ho ! Pardon !']);
range('q-milo1 q-milo2 q-milo3 q-milo4 q-milo5', ['Coucou ! Moi, c’est Milo !', 'Hein ? Pas moi !', 'Ouille, ouille, ouille !', 'Beurk ! Je suis tout collant !', 'Hi hi hi ! C’est moi !']);
range('q-lola1 q-lola2 q-lola3 q-lola4 q-lola5', ['Bonjour, bonjour ! Moi, c’est Lola !', 'Hein ? Jamais de la vie !', 'Aïe ! Mon cou !', 'Quelle horreur ! Ma coiffure !', 'Oups ! Pas fait exprès !']);
range('q-zin1 q-zin2 q-zin3', ['Blibli bloub !', 'Zouip, zouip, zouip !', 'Gnagna gnouf !']);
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
export const VITESSE = { g: .92, 'p-a': 1.22, 'p-i': 1.12, 'p-o': 1.14, 'p-s': 1.16, 'p-l': .94, 'p-m': 1.06, 'q-m': 1.08, 'q-z': 1.25 };
