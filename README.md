# LeSacA Poker

<img src="icones/icone-192.png" width="96" align="right" alt="Logo : un sac en cuir d’où sort un pique">

Application en français pour apprendre le poker (Texas Hold’em sans limite) sur téléphone, tablette et ordinateur, **sans argent réel** : les jetons sont fictifs, sans achat ni gain. Elle fonctionne hors ligne une fois ouverte et s’installe depuis le navigateur.

## Ce qu’elle contient

- **Leçons** : 27 leçons (règles, bons réflexes, calculs, jeu après le flop, notions avancées) avec exercices, et un lexique français-anglais.
- **Parties commentées** : 2 à 6 joueurs, cinq niveaux, partie libre ou mini-tournoi. Le coach commente chaque décision, prévient avant une erreur et donne des indices en trois temps. Un mode en autonomie garde les commentaires pour la fin.
- **Entraînement** : huit types d’exercices générés à l’infini (lire sa main, qui gagne, main maximale, outs, cotes, bluff, mains de départ, équité), révisions espacées, repères de mains de départ.
- **Analyse** : les 60 dernières mains à revoir décision par décision, et un calculateur d’équité.
- **Progrès** : enregistrés sur l’appareil, avec copie et import.

## Mettre en ligne

Il n’y a rien à compiler. Une fois ces fichiers sur `main` : dépôt GitHub → **Settings** → **Pages** → *Deploy from a branch* → `main`, dossier `/ (root)`. L’adresse affichée s’ouvre sur tous les appareils ; « Ajouter à l’écran d’accueil » (ou « Installer ») en fait une application.

## Développer

```bash
npm start              # serveur local sur http://localhost:8080
npm test               # vérifie règles, contenu des leçons, exercices et adversaires
npm run hors-ligne     # à lancer après toute modification : met à jour sw.js
node outils/logo.mjs   # redessine le logo et les icônes (avec Playwright)
node outils/tournoi-niveaux.mjs 5000 5-4   # compare deux niveaux d’adversaires
node outils/valider-coach.mjs 2 5000       # fait jouer les conseils du coach contre un niveau
```

| Fichier | Rôle |
| --- | --- |
| `js/noyau.js` | cartes, valeur des mains, équité |
| `js/table.js` | règles : enchères, pots annexes, abattage, rejeu |
| `js/lecture.js`, `js/robots.js` | éventails supposés, adversaires |
| `js/coach.js` | conseils et jugement des décisions |
| `js/exercices.js` | exercices reproductibles à partir d’une graine |
| `js/donnees/` | leçons, lexique, repères préflop, force des mains |
| `js/vues/` | écrans |

## Limites connues

- L’équité du coach est une estimation contre un éventail **supposé** à partir des actions adverses. Il n’utilise jamais les cartes cachées.
- Les repères préflop sont simplifiés et propres à l’application : ce n’est pas la sortie d’un solveur. Les seuils entre « imprécis » et « erreur » sont aussi un choix de l’application.
- Un programme qui suit le coach à la lettre gagne nettement contre les niveaux 1 et 2 ; contre les niveaux 3 à 5, 5 000 mains par niveau ne permettent pas de conclure.
- L’ordre des niveaux a été contrôlé en duel, entre programmes, et non contre des humains.
- Le bouton passe toujours au joueur suivant encore en jeu (règle du bouton simplifiée).

## Licences tierces

Polices Alegreya et Alegreya Sans (`vendor/polices`), licence OFL 1.1. Le détail est dans l’application : **Mes progrès → Licences**.
