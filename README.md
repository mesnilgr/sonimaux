# Les Sonimaux

Un jeu pour apprendre à lire en français : reconnaître les lettres, entendre leurs sons, les fondre en syllabes, puis lire des mots simples. Pas de tracé.

Jouer : https://mesnilgr.github.io/sonimaux/

## Le jeu

Une séance dure dix minutes et s'adapte : ce qui est fragile revient, ce qui est su s'espace (1, 3, 7, 21 puis 60 jours), un son nouveau par jour au plus une fois les trois premiers connus. Puis les créatures s'endorment jusqu'à la prochaine fois. Le premier jour, le jeu demande d'abord ce que l'enfant sait déjà.

L'enfant écoute un cri dans les buissons, attrape la bonne lettre et apprivoise la créature qui fait ce son. Il pousse ensuite deux créatures l'une contre l'autre pour former une syllabe, nourrit le monstre Gobe-Tout avec ce qu'il lit, et ouvre des coffres à chapeaux.

- Sons : a, i, o, s, l, m
- Syllabes : sa, si, so, la, li, lo, ma, mi, mo
- Mots : ami, lama, solo

Aucun écran ne demande de savoir lire une consigne : une voix parle et une main montre le geste.

## L'espace parents

Appui de deux secondes sur « Parents ». Six pages : où en est l'enfant et quoi faire ce soir, la carte des sons, les activités sans écran et la fiche à imprimer, les voix, les réglages (profils, durée, volumes, mode calme, sauvegarde), et la méthode avec ses sources.

Tout reste dans le navigateur de l'appareil : ni compte, ni mesure d'audience, ni envoi. Aucune voix de parent n'est dans ce dépôt. Une sauvegarde se télécharge depuis les réglages.

## Le code

Site statique, sans étape de build, servi tel quel par GitHub Pages (branche `main`, dossier racine).

- `jeu/jeu.js` : le démarrage ; `jeu/parcours.js` : la séance, du réveil au dodo
- `jeu/revision.js` : ce que l'enfant voit ensuite, d'après ce qu'il a réussi. Tous les seuils sont dans `REGLES`, en tête. Aucun écran, aucun son : `tests/unites/revision.test.mjs` y fait jouer des enfants simulés
- `jeu/ecrans/` : un fichier par écran
- `jeu/parents/` : un fichier par page ; `conseils.js` choisit la phrase et l'activité du moment, sans écran
- `sw.js` : le jeu hors ligne. Avant chaque mise en ligne : `node outils/liste.mjs`, qui met à jour sa liste et ses empreintes
- `jeu/contenu.js` : sons, syllabes, mots, phrases et mondes. On ajoute à la fin du parcours, on n'insère jamais
- `jeu/graphemes.js` : découpe un mot en sons (« chou » = ch + ou) et dit s'il se déchiffre
- `jeu/etat.js` : la partie, dans `sonimaux.v2`. L'ancienne `sonimaux.v1` est convertie et laissée en place
- `jeu/outils.js` : attendre, parler, dessiner, montrer le geste
- `jeu/scenes.js` : Malo, Milo et Lola, les verbes qu'ils jouent, et la bête inventée pour chaque Zinzin
- `jeu/gags.js` : le monstre, les coffres et les autres bêtises
- `jeu/sons.js` : les voix, les sons tenus et leur fusion, l'enregistrement
- `jeu/banque.js` : le texte de chaque voix et son fichier
- `jeu/son/` : voix générées (ElevenLabs), bruitages et musique
- `jeu/police/` : Baloo 2, sous licence libre OFL
- `jeu/dessins.js`, `jeu/letters.js` : les dessins et les lettres, en SVG

Le même code tourne aussi comme artifact Claude. Là seulement, les voix enregistrées suivent le compte (`relie` dans `sons.js`).

## Ouvrir un contenu nouveau

Les phrases et les Zinzins sont fermés (`LIRE` dans `jeu/contenu.js`) tant que leurs voix ne sont pas validées à l'oreille.

- `?apercu=1` à la fin de l'adresse les ouvre pour essayer, à partir de l'étape 5, sans toucher à la partie de l'enfant
- `ecoute.html` fait écouter chaque voix nouvelle et prépare la liste de celles à refaire
- `outils/voix.py` découpe une prise de voix en répliques et règle leur volume

Essayer en local : `python3 -m http.server`, puis ouvrir http://localhost:8000

`node tests/theatre.mjs` photographie chaque verbe avec chaque personnage. Tests : `npm install`, puis `npm test` (variable `CHROMIUM` : chemin du navigateur).
