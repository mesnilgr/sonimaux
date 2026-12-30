// revision.js — ce que l'enfant voit ensuite, décidé d'après ce qu'il a réussi. Ni écran ni son ici : tout se teste en quelques millisecondes.
/** Les seuils. Ils viennent de repères de recherche et du bon sens, pas d'une mesure sur un enfant : à ajuster après deux semaines d'usage. */
export const REGLES = {
  delais: [1, 1, 3, 7, 21, 60],                       // jours avant la prochaine révision, par palier
  chute: 2,                                           // paliers perdus sur un raté
  retour: 2,                                          // un raté revient deux questions plus loin
  su: { bons: 9, sur: 10, jours: 2 },                 // « su » : 9 des 10 dernières réponses, sur 2 jours différents
  cartes: { peu: 3, plein: 4, des: 4 },               // trois cartes, puis quatre dès que quatre sons sont connus
  nouveau: { parSeance: 1, amorce: 3, derniers: 3, part: .8, mini: 3, retard: 12, patience: 3, souple: .65 }, // après trois séances sans rien de neuf, on demande un peu moins : piétiner décourage. amorce : les trois premiers sons peuvent venir ensemble, car avec un ou deux il n'y a rien à jouer
  seance: { duree: 10, dodo: 1, reveil: 8, minimum: 4, rates: 3, entre: 2 },        // minutes, questions du réveil, ratés de suite avant de changer de jeu, heures entre deux séances d'un même jour
  premier: { sons: 6, syllabes: 6, mots: 4, bons: 5, suite: 3 },
  gardees: 60,                                        // séances conservées
};
/** Ce que dure chaque activité, en minutes : mesuré sur le jeu, avec un enfant tranquille. */
export const DUREES = { lettre: 1.6, syl: .9, jeu: 1, mot: 1.5, lis: .7, etape: .4, troupe: 1, phrase: 1.1, zinzin: 1.3, glisse: .4 };

/* ---------- les jours ---------- */
export const plus = (jour, n) => { const [a, m, j] = jour.split('-').map(Number), d = new Date(Date.UTC(a, m - 1, j + n)); return d.toISOString().slice(0, 10); };
export const ecart = (de, a) => Math.round((Date.parse(a) - Date.parse(de)) / 864e5);

/* ---------- une fiche, une réponse ---------- */
export const vierge = () => ({ ok: 0, rate: 0, suite: 0, dern: [], jours: [], boite: 0, du: '', conf: {}, aide: 0 });
/** Combien de bonnes réponses parmi les dernières. */
export const bons = (f) => f.dern.reduce((s, x) => s + x, 0);
export const su = (f) => !!f && f.dern.length >= REGLES.su.sur && bons(f) >= REGLES.su.bons && f.jours.length >= REGLES.su.jours;
/**
 * Une réponse. bien : juste du premier coup et sans aide. avec : ce que l'enfant a choisi à la place. cartes : combien de choix il avait.
 * Un jeu à deux choix fait avancer la révision, mais ne compte jamais pour « su ».
 */
export function repondre(f, { bien, jour, avec = '', aide = false, cartes = 4 }) {
  const n = { ...vierge(), ...f, conf: { ...(f && f.conf) }, jours: [...((f && f.jours) || [])], dern: [...((f && f.dern) || [])] };
  if (aide) n.aide++; if (avec) n.conf[avec] = (n.conf[avec] || 0) + 1;
  const ok = bien && !aide;
  if (ok) {
    n.ok++; n.suite++; n.lu = n.lu || jour; if (n.jours.at(-1) !== jour) n.jours = [...n.jours, jour].slice(-5);
    if (n.du <= jour && n.monte !== jour) { n.boite = Math.min(5, n.boite + 1); n.monte = jour; } // un palier au plus par jour, et seulement quand la révision est due
    if (n.du <= jour) n.du = plus(jour, REGLES.delais[n.boite]);
  } else { n.rate++; n.suite = 0; n.boite = Math.max(0, n.boite - REGLES.chute); n.du = jour; }
  if (cartes > 2) n.dern = [...n.dern, ok ? 1 : 0].slice(-10);
  if (su(n)) { n.solide = n.solide || jour; delete n.revoir; } else if (n.solide && n.dern.slice(-2).join('') === '00') { delete n.solide; n.revoir = jour; }
  return n;
}
/** L'état montré au parent : 'non' (pas rencontré), 'decouvert', 'solide', 'revoir'. */
export const etat = (f, vu = true) => (!vu ? 'non' : !f ? 'decouvert' : f.solide ? 'solide' : f.revoir ? 'revoir' : 'decouvert');
export const enRetard = (f, jour) => !f || !f.du || f.du <= jour;
const fragile = (f) => (f ? f.boite * 2 + Math.min(4, f.suite) + (f.dern.length ? 4 * bons(f) / f.dern.length : 0) : 0); // plus c'est petit, plus c'est fragile
export const dur = (f) => !f || !f.solide && (f.suite < 2 || bons(f) < f.dern.length * .7);

/* ---------- quoi demander ---------- */
/** Les questions d'une révision : ce qui est en retard d'abord, le plus fragile en tête, et jamais deux difficiles de suite si un facile existe. */
export function serie(items, fiches, n, jour, alea = Math.random) {
  if (!items.length) return []; const F = (q) => fiches(q), r = new Map(items.map((q) => [q, alea()]));
  const ordre = [...items].sort((x, y) => enRetard(F(y), jour) - enRetard(F(x), jour) || fragile(F(x)) - fragile(F(y)) || r.get(x) - r.get(y));
  const pris = ordre.slice(0, n), durs = pris.filter((q) => dur(F(q))), faciles = pris.filter((q) => !dur(F(q)));
  const reserve = ordre.filter((q) => !dur(F(q)) && !pris.includes(q)), s = [];
  while (durs.length || faciles.length) {
    const veutFacile = s.length && dur(F(s.at(-1))); let q = veutFacile ? faciles.shift() || reserve.shift() : durs.shift() || faciles.shift();
    if (!q) q = durs.shift(); if (!q) break; s.push(q); if (s.length >= n) break;
  }
  // trop peu de choses connues : on retourne les plus fragiles, sans jamais demander deux fois de suite la même
  for (let i = 0; s.length < n && i < n * 4; i++) { const q = ordre[i % ordre.length]; if (q !== s.at(-1) || ordre.length === 1) s.push(q); }
  return s;
}
/** Les mauvaises cartes : les confusions connues de cet enfant, puis les sons voisins, puis ce qui se ressemble, puis le hasard. */
export function leurres(q, pool, n, { fiche, voisins = () => [], commun = () => 0, alea = Math.random } = {}) {
  const conf = (fiche && fiche.conf) || {}, v = voisins(q), r = new Map(pool.map((x) => [x, alea()]));
  return pool.filter((x) => x !== q).sort((x, y) => (conf[y] || 0) - (conf[x] || 0) || v.includes(y) - v.includes(x) || commun(y, q) - commun(x, q) || r.get(x) - r.get(y)).slice(0, n);
}
export const combien = (nSons) => (nSons >= REGLES.cartes.des ? REGLES.cartes.plein : REGLES.cartes.peu);
/** Un nouveau son est-il permis ? Un par séance, et seulement si les derniers tiennent et que les révisions ne débordent pas. */
export function nouveauPermis({ sons, fiches, retard, nouveaux, creux = 0 }) {
  const R = REGLES.nouveau; if (nouveaux >= R.parSeance && sons.length >= R.amorce) return false; if (retard >= R.retard) return false;
  return sons.slice(-R.derniers).every((q) => { const f = fiches(q); return f && f.dern.length >= R.mini && bons(f) >= (creux >= R.patience ? R.souple : R.part) * f.dern.length; });
}

/** Combien de séances de suite sans son nouveau. */
export const sansNeuf = (seances) => { let n = 0; while (n < seances.length && !seances.at(-1 - n).nouveau.length) n++; return n; };

/* ---------- le plan de la séance ---------- */
export const nouvelleSeance = (jour) => ({ jour, min: 0, nouveau: [], justes: 0, total: 0, gags: [], faits: [], rates: 0, facile: false });
/**
 * L'activité suivante. P : le parcours [[genre, valeur]…] ; pas : la place dedans ; vus : ce qui est déjà acquis ; s : la séance en cours.
 * Rend { k, v, pas } : pas n'est donné que si l'activité vient du parcours et le fait avancer.
 */
export function prochain({ P, pas, vus, sons, revisables, mots, fiches, s, jour, duree = REGLES.seance.duree, creux = 0 }) {
  const reste = duree - s.min, fait = (k) => s.faits.filter((x) => x === k).length, dernier = s.faits.at(-1);
  if (reste <= REGLES.seance.dodo) return { k: 'dodo' };
  const tient = (k) => DUREES[k] <= reste - REGLES.seance.dodo + .75;
  const retard = revisables.filter((q) => enRetard(fiches(q), jour)).length;
  if (!s.faits.length && revisables.length > 2) return { k: 'jeu', v: Math.max(REGLES.seance.minimum, Math.min(REGLES.seance.reveil, retard)) }; // le réveil de l'île
  if (s.facile && sons.length) return { k: vus.some((q) => q.length === 2) ? 'glisse' : 'jeu', v: 3, facile: true };
  while (pas < P.length && ['lettre', 'syl', 'mot'].includes(P[pas][0]) && vus.includes(P[pas][1])) pas++;
  if (pas < P.length) { const [k, v] = P[pas], permis = k !== 'lettre' || nouveauPermis({ sons, fiches, retard, nouveaux: s.nouveau.length, creux }); if (permis && tient(k) && !(k === 'jeu' && dernier === 'jeu')) return { k, v, pas }; if (permis && k === 'jeu') return prochain({ P, pas: pas + 1, vus, sons, revisables, mots, fiches, s, jour, duree, creux }); }
  // rien de neuf à montrer : on consolide, en changeant de jeu à chaque fois ; lire d'abord
  const passe = (k) => P.slice(0, pas).some((x) => x[0] === k), choix = [];
  if (passe('phrase')) choix.push('phrase'); if (passe('zinzin')) choix.push('zinzin'); if (mots.length > 1) choix.push('lis'); if (revisables.length) choix.push('jeu'); if (revisables.some((q) => q.length > 1)) choix.push('glisse');
  const k = choix.filter((x) => x !== dernier && tient(x)).sort((x, y) => fait(x) - fait(y))[0] || (choix.includes('jeu') && tient('jeu') ? 'jeu' : 'glisse');
  return choix.length ? { k, v: { jeu: 5, lis: 3, zinzin: 3 }[k] } : { k: 'dodo' };
}
/** La dernière question : toujours une chose sue, pour finir sur une réussite. */
export const plusSur = (items, fiches) => [...items].sort((x, y) => !!(fiches(y) || {}).solide - !!(fiches(x) || {}).solide || fragile(fiches(y)) - fragile(fiches(x)))[0];

/* ---------- le premier jour ---------- */
/** Peut-on encore arrêter le questionnaire ? Vrai dès qu'il ne peut plus être réussi. */
export const perdu = (rep, n, faut) => n - rep.length + rep.filter(Boolean).length < faut;
/** Ce que le questionnaire prouve : tout ce qui est juste, ou le début sans faute s'il a été arrêté. */
export function acquis(items, rep, { bons: faut, suite }) {
  const ok = items.filter((_, i) => rep[i]); if (ok.length >= faut) return items.filter((_, i) => rep[i] !== false);
  const k = rep.indexOf(false), debut = items.slice(0, k < 0 ? rep.length : k); return debut.length >= suite ? debut : [];
}
/** Une chose sautée entre au palier 2 : elle reviendra une fois, pour vérifier. */
export const sautee = (jour) => ({ ...vierge(), boite: 2, du: plus(jour, REGLES.delais[2]) });

/* ---------- entre deux séances ---------- */
/** L'île dort-elle ? parJour : 1, 2, ou 0 pour « sans limite ». */
export function dort({ seances, jour, heure, parJour = 1, reveil = 0 }) {
  if (!parJour) return false; const duJour = seances.filter((x) => x.jour === jour && x.fini && x.fini > reveil); if (!duJour.length) return false;
  return duJour.length >= parJour || heure - duJour.at(-1).fini < REGLES.seance.entre * 36e5;
}
