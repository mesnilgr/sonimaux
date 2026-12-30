// graphemes.js — un mot est une suite de SONS, pas de lettres : « chou » fait ch + ou. Aucun écran, aucun son ici.
const VOYELLES = 'aeiouyéèêàâîôû', voyelle = (c) => !!c && VOYELLES.includes(c);
const DEUX = ['ou', 'ch', 'oi'], NEZ = ['on', 'an', 'in', 'un'];
/** Les sons écrits d'un mot, dans l'ordre. sonsDe('dragon') → d r a g on ; sonsDe('domino') → d o m i n o. */
export function sonsDe(mot) {
  const m = mot.toLowerCase(), sons = [];
  for (let i = 0; i < m.length;) {
    const deux = m.slice(i, i + 2), apres = m[i + 2];
    // « on », « an », « in », « un » ne font un seul son que si aucune voyelle ni un n ne suit
    const s = DEUX.includes(deux) || (NEZ.includes(deux) && !voyelle(apres) && apres !== 'n') ? deux : m[i];
    sons.push(s); i += s.length;
  }
  return sons;
}
/** Les groupes que l'oreille entend : « Léa a ri. » → les mots, sans ponctuation. */
export const motsDe = (phrase) => phrase.replace(/[.!?,]/g, '').split(/[ ’']/).filter(Boolean);
/** Pourquoi ce mot ne peut pas encore être lu avec les sons connus ; chaîne vide s'il se lit. 'e muet' est un savoir à part. */
export function obstacle(mot, connus) {
  const S = sonsDe(mot), fin = S.length - 1, v = (s) => !!s && (voyelle(s[0]) || s === 'oi');
  for (let i = 0; i < S.length; i++) {
    const s = S[i], av = S[i - 1], ap = S[i + 1];
    if (!connus.includes(s)) return `son pas encore appris : ${s}`;
    if (s === 's' && v(av) && v(ap) && !NEZ.includes(av)) return 's entre deux voyelles se dit z';
    if ((s === 'c' || s === 'g') && ap && 'eéèêiy'.includes(ap[0])) return `${s} doux`;
    if (s === ap && !v(s)) return 'consonne double';
    if (s === 'e' && i < fin && !v(ap) && (i + 1 === fin || !v(S[i + 2]))) return 'e fermé se dit è';
    if (s === 'e' && i === fin && S.length > 2 && !connus.includes('e muet')) return 'e muet';
    if (i === fin && i > 0 && ['t', 'd', 'p', 'x', 'z'].includes(s)) return 'lettre finale peut-être muette';
  }
  return '';
}
