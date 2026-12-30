// jeu.js — Les Sonimaux : écouter, reconnaître, fondre, lire. Aucun geste d'écriture : le doigt ne fait que toucher et glisser.
// Ici, seulement le démarrage. Les écrans sont dans ecrans/, le contenu dans contenu.js, la partie dans etat.js.
import { S, $, scene, zik, repete } from './outils.js';
import { PARCOURS } from './contenu.js';
import { E } from './etat.js';
import { ile } from './ecrans/ile.js';
import { quandRecu, reprend } from './parents/cadre.js';

$('#bIle').onclick = () => { S.fx.tap(); ile(); };
$('#bRe').onclick = repete;
addEventListener('pointerdown', S.reveille, { capture: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { S.coupe(); zik(false); } else if (scene.className === 'ile') zik(true); });
document.addEventListener('contextmenu', (e) => e.preventDefault());
S.quandSons(quandRecu);
S.charge().then(S.relie); ile(true); reprend();
window.__sonimaux = { get E() { return E; }, S, PARCOURS }; // pour les essais automatiques
