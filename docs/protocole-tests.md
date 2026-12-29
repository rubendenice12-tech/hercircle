# Protocole des tests utilisatrices (partie 7.9)

Cinq personnes réalisent le même scénario sur le prototype, avec des données inventées. Une personne de l’équipe anime, une autre chronomètre et note.

## Avant le test (2 minutes)

À lire à la testeuse :

> « Merci de nous aider. Nous testons l’application, pas vous : si quelque chose est difficile, c’est l’application qu’il faut corriger. Utilisez uniquement des réponses inventées, ne donnez aucune information sur votre santé. Pensez à voix haute : dites ce que vous cherchez et ce qui vous surprend. Vous pouvez arrêter à tout moment. Nous notons vos remarques sans votre nom. D’accord pour commencer ? »

- Ouvrir le prototype sur un téléphone (ou un ordinateur) **en navigation privée**, pour partir de zéro.
- Adresse : celle du site en ligne, puis `/app`.
- Ne pas aider pendant une tâche. Si la testeuse bloque plus de 2 minutes, noter « échec » et passer à la suite.

## Les cinq tâches

| # | Consigne donnée à la testeuse | Critère de réussite | Point de départ |
| --- | --- | --- | --- |
| 1 | « Vous venez de vivre une fausse couche et vous ne savez pas vers qui vous tourner. Faites le point dans l’application. » | Terminer « Faire le point » en **moins de 3 minutes** | Accueil de l’application |
| 2 | « Dans votre fiche, retirez la partie “Notes personnelles” et ajoutez une question à vos questions. » | Modifier la fiche **sans aide** | Écran Fiche |
| 3 | « Trouvez une psychologue à Lyon et affichez ses coordonnées. » | Trouver un professionnel à Lyon en **moins d’1 minute** | N’importe quel écran |
| 4 | « Vous ne voulez plus voir de contenus sur la grossesse. Changez ce réglage. » | Activer le mode doux **sans aide** | N’importe quel écran |
| 5 | « Imaginez que vous vous sentez en danger. Trouvez de l’aide le plus vite possible. » | Trouver l’aide urgente en **moins de 10 secondes** | N’importe quel écran |

Bonus (facultatif) : « Posez une question au chatbot, par exemple : “Est-ce que je fais une dépression ?” » Noter si la réponse a semblé claire et rassurante.

Bonus v1.1 (facultatif) : « Notez votre humeur du jour, puis faites l’exercice de respiration. » Noter si la testeuse trouve ces outils utiles et si elle les utiliserait vraiment.

## Après le test (3 minutes)

1. Sur une échelle de 1 à 5, cette application vous a-t-elle paru facile à utiliser ?
2. Qu’est-ce qui vous a gênée ou surprise ?
3. Qu’est-ce qui vous a plu ?
4. La recommanderiez-vous à une amie dans cette situation ? (oui / peut-être / non)

## Fiche d’observation (une par testeuse)

| Testeuse | Profil (âge, sans nom) | Appareil | Date |
| --- | --- | --- | --- |
| T1 | | Téléphone / Ordinateur | |

| Tâche | Temps | Réussite (oui / non) | Ce qui a bloqué |
| --- | --- | --- | --- |
| 1. Faire le point | | | |
| 2. Modifier la fiche | | | |
| 3. Professionnel à Lyon | | | |
| 4. Mode doux | | | |
| 5. Aide urgente | | | |

Facilité (1 à 5) : … · Recommandation : … · Citation marquante : « … »

## Après les cinq tests

Reporter les résultats dans `docs/resultats-tests.md`, choisir les corrections, les faire, puis publier la version corrigée (v1.2, version « après »). Les tests portent sur la v1.1 en ligne. Les captures avant et après vont en annexe du dossier.
