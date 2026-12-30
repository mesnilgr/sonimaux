// progres.js — la carte des sons, la fiche de chacun, les syllabes, les mots lus, les confusions, l'historique
import { S, $, $$ } from '../outils.js';
import { TOUT, MONDES } from '../contenu.js';
import { E, a, fiche, jourDe } from '../etat.js';
import { bons, enRetard } from '../revision.js';
import { bete, NOMS } from '../dessins.js';
import { FICHES } from './sons-parents.js';
import { confusions, motsLus, phrasesLues, pluriel } from './conseils.js';
import { sur, quand, etatDe, marque, ETATS, CON, VOYL } from './commun.js';
const points = (f) => (f && f.dern.length ? `<span class="dern" role="img" aria-label="${bons(f)} sur ${f.dern.length}">${f.dern.map((x) => `<i class="${x ? 'ok' : 'non'}">${x ? '✓' : '·'}</i>`).join('')}</span> ${bons(f)} sur ${f.dern.length}` : 'Pas encore de réponse');
function detail(q) {
  const f = fiche(q), e = etatDe(q), x = FICHES[q], conf = Object.entries((f && f.conf) || {}).sort((u, v) => v[1] - u[1]);
  return `<section class="bloc fiche" id="fiche" tabindex="-1"><div class="tete-fiche"><div class="mini-bete ${e === 'non' ? 'ombre' : ''}">${bete(q)}</div><div><h3>${q}${NOMS[q] ? `, ${NOMS[q]}` : ''}</h3>${marque(e)}</div><button id="fX">Fermer la fiche</button></div>
   <dl><dt>Les dernières réponses</dt><dd>${points(f)}</dd><dt>Confondu avec</dt><dd>${conf.length ? conf.slice(0, 3).map(([y, n]) => `${sur(y)} (${n} fois)`).join(', ') : 'Rien pour l’instant'}</dd><dt>Prochaine révision</dt><dd>${!a(q) ? 'Après la rencontre' : enRetard(f, jourDe()) ? 'À la prochaine séance' : quand(f.du)}</dd></dl>
   ${x ? `<p><b>Comment le dire.</b> ${x.bouche} ${x.eviter}</p><p><button id="fE">Écouter le son</button></p><p><b>Une activité.</b> ${x.jeu}</p>` : ''}</section>`;
}
export function progres(P, o, va) {
  const C = confusions(E).filter((x) => !x.passee).slice(0, 3), M = [...motsLus(E), ...phrasesLues(E)], reste = MONDES.filter((m) => !m.ouvert).flatMap((m) => m.sons.filter((x) => x !== 'e muet' && x !== 'un')).length;
  P.innerHTML = `<h3>La carte des sons</h3><p>Touchez une créature pour ouvrir sa fiche.</p>
   <ul class="carte-sons">${TOUT.map((q) => { const e = etatDe(q); return `<li><button data-fiche="${q}" aria-expanded="${o.fiche === q}" class="c-${e}"><span class="${e === 'non' ? 'ombre' : ''}">${bete(q)}</span>${marque(e)}</button></li>`; }).join('')}</ul>${o.fiche ? detail(o.fiche) : ''}
   <details><summary>Que veulent dire ces quatre états ?</summary><dl>${Object.keys(ETATS).map((e) => `<dt>${marque(e)}</dt><dd>${ETATS[e].dit}</dd>`).join('')}</dl></details>
   <p class="mini">${reste} autres sons arriveront avec les prochains mondes.</p>
   <h3>Les syllabes</h3><div class="defile"><table><thead><tr><td></td>${VOYL.map((v) => `<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${CON.map((c) => `<tr><th scope="row">${c}</th>${VOYL.map((v) => { const e = etatDe(c + v); return `<td class="c-${e}"><b>${c + v}</b>${marque(e)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
   <h3>Ce qui a été lu</h3>${M.length ? `<ul class="lus">${M.map((q) => `<li><b>${sur(q)}</b><span>${fiche(q).lu ? 'la première fois ' + (/^\d/.test(quand(fiche(q).lu)) ? 'le ' : '') + quand(fiche(q).lu) : 'déjà lu'}</span></li>`).join('')}</ul>` : '<p>Les mots et les phrases lus sans aide apparaîtront ici, avec leur date.</p>'}
   <h3>Les confusions</h3>${C.length ? `<ul class="lus">${C.map((x) => `<li><b>${sur(x.x)} et ${sur(x.y)}</b><span>${x.n} fois. ${x.pourquoi}</span></li>`).join('')}</ul>` : '<p>Aucune confusion qui revienne.</p>'}
   <h3>Les séances</h3>${E.seances.length ? `<ul class="lus seances">${[...E.seances].reverse().map((s) => `<li><b>${quand(s.jour)}</b><span>${Math.max(1, Math.round(s.min))} min, ${pluriel(s.justes, 'réussite')} sur ${s.total}${s.nouveau.length ? ', nouveau : ' + s.nouveau.join(', ') : ''}</span></li>`).join('')}</ul>` : '<p>Aucune séance pour l’instant.</p>'}
   <p class="mini cadre">Ce bilan décrit ce qui s’est passé dans le jeu. Le jeu n’entend pas l’enfant : il sait ce qu’il a choisi, pas ce qu’il a prononcé. Ce n’est pas un diagnostic. Une inquiétude durable se partage avec l’enseignant ou le médecin.</p>`;
  $$('[data-fiche]', P).forEach((b) => { b.onclick = () => { const q = b.dataset.fiche; va('progres', { fiche: o.fiche === q ? '' : q }); const F = $('#fiche'); if (F) { F.scrollIntoView({ block: 'nearest' }); F.focus({ preventScroll: true }); } }; });
  if ($('#fX')) { $('#fX').onclick = () => { const q = o.fiche; va('progres'); $(`[data-fiche="${q}"]`).focus(); }; $('#fE').onclick = () => { S.reveille(); S.cri(o.fiche, 1400); }; }
}
