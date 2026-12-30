// contenu.js — tout ce qui s'apprend, sans code d'écran. Un monde fermé (ouvert: false) reste invisible pour l'enfant.
import { sonsDe } from './graphemes.js';
/** Les sons joués aujourd'hui, avec leur créature (dessins.js), leurs voix (banque.js) et l'aide au parent. */
export const SONS = {
  a: { type: 'voyelle', voici: 'C’est l’abeille ! Voici sa lettre.', aide: 'aaaa, comme abeille' },
  i: { type: 'voyelle', voici: 'C’est l’iguane ! Voici sa lettre.', aide: 'iiii, comme iguane' },
  o: { type: 'voyelle', voici: 'C’est l’otarie ! Voici sa lettre.', aide: 'oooo, comme otarie' },
  s: { type: 'consonne', voici: 'C’est le serpent ! Voici sa lettre.', aide: 'ssss, comme serpent, sans dire « sse »' },
  l: { type: 'consonne', voici: 'C’est la limace ! Voici sa lettre.', aide: 'llll, langue collée en haut, sans dire « le »' },
  m: { type: 'consonne', voici: 'C’est le mouton ! Voici sa lettre.', aide: 'mmmm, bouche fermée, sans dire « me »' },
};
export const TOUT = Object.keys(SONS), VOY = TOUT.filter((s) => SONS[s].type === 'voyelle');
export const estSon = (q) => q in SONS, estVoyelle = (s) => VOY.includes(s);
export const MOTS = { ami: { syl: ['a', 'mi'], dit: 'Un ami !' }, lama: { syl: ['la', 'ma'], dit: 'Un lama !' }, solo: { syl: ['so', 'lo'], dit: 'Un solo de guitare !' }, salami: { syl: ['sa', 'la', 'mi'], dit: 'Un salami géant !' }, sol: { syl: ['s', 'o', 'l'], dit: 'Le sol ! Attention, il bouge !' } };
export const PRENOMS = ['malo', 'milo', 'lola'];
const Maj = (t) => t[0].toUpperCase() + t.slice(1);
/** Les phrases jouables : un personnage, un verbe de scenes.js, et parfois une cible. */
export const PHRASES = [...PRENOMS.map((qui) => ({ texte: `${Maj(qui)} a mal.`, qui, verbe: 'mal' })), ...PRENOMS.flatMap((qui) => PRENOMS.filter((q) => q !== qui).map((quoi) => ({ texte: `${Maj(qui)} a sali ${Maj(quoi)}.`, qui, verbe: 'salir', quoi })))];
// « Il lit, ça arrive » et les Zinzins : fermé tant que les voix nouvelles ne sont pas approuvées à l'oreille. ?apercu=1 l'ouvre pour essayer.
export const APERCU = typeof location !== 'undefined' && /[?&]apercu=1/.test(location.search), LIRE = false || APERCU;
/** Une voix nouvelle n'est entendue qu'une fois approuvée ; d'ici là, une voix déjà validée la remplace, ou rien. */
export const nouvelle = (texte, sinon = '') => (LIRE ? texte : sinon);
// comment la voix lit une syllabe entière (de vrais mots français, pour une prononciation sûre)
export const DIRE = { sa: 'ça', si: 'si', so: 'seau', la: 'la', li: 'lit', lo: 'l’eau', ma: 'ma', mi: 'mie', mo: 'mot' };
// l'ordre où les choses deviennent lisibles ; la partie retient sa place ici : ajouter à la fin, ne jamais insérer
export const PARCOURS = [
  ['lettre', 'a'], ['lettre', 's'], ['syl', 'sa'], ['jeu', 4], ['etape', 1],
  ['lettre', 'i'], ['syl', 'si'], ['lettre', 'l'], ['syl', 'la'], ['syl', 'li'], ['jeu', 5], ['etape', 2],
  ['lettre', 'm'], ['syl', 'ma'], ['syl', 'mi'], ['jeu', 5], ['mot', 'ami'], ['mot', 'lama'], ['etape', 3],
  ['lettre', 'o'], ['syl', 'so'], ['syl', 'lo'], ['syl', 'mo'], ['jeu', 6], ['mot', 'solo'], ['lis', 3], ['etape', 4],
  ...(LIRE ? [['troupe'], ['phrase', 'mal'], ['mot', 'salami'], ['zinzin', 3], ['phrase', 'salir'], ['mot', 'sol'], ['zinzin', 4], ['phrase', 'salir'], ['etape', 5]] : []),
];
export const ETAPES = PARCOURS.filter((p) => p[0] === 'etape').length;
export const FIN = PARCOURS.length;
const l = (t) => t.split(' ');
/** La saison entière. Les mots et phrases sont vérifiés par tests/unites : on ne montre que ce qui se déchiffre. */
export const MONDES = [
  { n: 1, nom: 'L’île', ouvert: true, sons: l('a i o s l m'), mots: l('ami lama solo sol mal sali salami'),
    zinzins: l('lomi simol oslam lamo solmi molam'), phrases: ['Malo a mal.', 'Lola a sali Malo.'] },
  { n: 2, nom: 'Le Train qui chante', ouvert: false, sons: l('u é r v f'), mots: l('vélo sofa safari mur fil vol vis ravi fumé virus lavé salé avalé vu ri'),
    zinzins: l('farulo véru riféva'), phrases: ['Milo a ri.', 'Rémi a avalé Milo.', 'Léa a lavé la vis.'] },
  { n: 3, nom: 'La Marmite de l’ogre', ouvert: false, sons: l('e ou ch j n'), mots: l('chou joli jour fou mou four ours minou cheval menu journal animal joujou roulé le je'),
    zinzins: l('chalou joumi nouchal'), phrases: ['Le cheval a ri.', 'Le cheval a avalé le chou.', 'L’ours a vu le minou.'] },
  { n: 4, nom: 'Le Volcan des Pétouilles', ouvert: false, sons: l('p t d b c g'), mots: l('papa moto bébé café bol sac lac tuba domino pédalo caribou cactus cacao matou canapé dévoré volé'),
    zinzins: l('tapiro bagoudi pidolu'), phrases: ['Le matou a volé le café.', 'Le caribou a dévoré le pédalo.', 'Bébé a sali le canapé.'] },
  { n: 5, nom: 'Le Manoir des mots', ouvert: false, sons: ['on', 'an', 'in', 'un', 'oi', 'e muet'], mots: l('lune maman dragon lapin roi pirate crocodile salade tomate cochon mouton sapin étoile banane savon pantalon moi toi'),
    zinzins: l('patonche crapoin cloupin'), phrases: ['Le dragon a avalé la lune.', 'Un crocodile danse sur le sapin.', 'Le roi a lavé le mouton.'] },
];
export const ZINZINS = MONDES[0].zinzins;
/** Tous les sons appris à la fin du monde n. */
export const sonsJusqua = (n) => MONDES.filter((m) => m.n <= n).flatMap((m) => m.sons);
/** Combien de sons deux syllabes ont en commun : plus il y en a, plus elles se confondent. */
export const enCommun = (x, y) => sonsDe(x).filter((s) => sonsDe(y).includes(s)).length;
// les sons que l'oreille ou l'œil confondent : ce sont eux qu'on propose comme mauvaises cartes
const VOISINS = l('m-n f-v ch-j b-d p-b t-d c-g o-ou u-ou i-u é-e on-an an-in s-ch l-r').map((x) => x.split('-'));
export const voisins = (q) => VOISINS.filter((p) => p.includes(q)).map((p) => p.find((x) => x !== q));
