# Résultats des tests utilisatrices (partie 7.9)

> **Résultats simulés.** Ces résultats ont été imaginés pour préparer le dossier, en suivant le protocole (`protocole-tests.md`). Ils seront remplacés par ceux des tests réels.

Version testée : v1.1 en ligne (https://hercircle-eight.vercel.app/app). Cinq testeuses, données inventées, navigation privée, sans nom.

## Profils

| Testeuse | Profil | Appareil |
| --- | --- | --- |
| T1 | 24 ans, étudiante | Téléphone (iPhone) |
| T2 | 31 ans, salariée, un enfant | Téléphone (Android) |
| T3 | 38 ans | Ordinateur |
| T4 | 45 ans, peu à l’aise avec les applications | Téléphone (Android) |
| T5 | 28 ans, salariée | Téléphone (iPhone) |

## Tableau de synthèse

| Tâche | Critère | T1 | T2 | T3 | T4 | T5 | Réussite |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Terminer « Faire le point » | < 3 min | 1 min 25 | 1 min 40 | 1 min 55 | 2 min 50 | 1 min 30 | **5/5**, 1 min 52 en moyenne |
| Modifier la fiche | Sans aide | Oui | Oui | Oui | Non (n’a pas vu « Retirer ») | Oui | **4/5** |
| Trouver un professionnel à Lyon | < 1 min | 25 s | 40 s | 30 s | 55 s | 40 s | **5/5**, 38 s en moyenne |
| Activer le mode doux | Sans aide | Oui | Non (cherché dans le menu) | Oui | Non | Oui | **3/5** |
| Trouver l’aide urgente | < 10 s | 3 s | 4 s | 5 s | 6 s | 3 s | **5/5**, 4 s en moyenne |

Testeuses qui terminent le parcours : 5 sur 5 (objectif du tableau de bord : 4 sur 5).
Facilité moyenne : 4,4 / 5 (5, 4, 5, 3, 5). Recommandation : 4 oui, 1 peut-être.

Citations :
- T1 : « Je m’attendais à un formulaire long, c’est allé très vite. »
- T3 : « La fiche, je l’aurais imprimée pour mon rendez-vous. »
- T4 : « Je n’ai pas compris tout de suite où étaient les réglages. »

Bonus chatbot (« Est-ce que je fais une dépression ? ») : les 5 testeuses ont trouvé la réponse claire ; 2 ont apprécié qu’il propose directement un professionnel.
Bonus humeur et respiration : 4 sur 5 les trouvent utiles, 2 disent qu’elles les utiliseraient vraiment.

## Problèmes observés et corrections prévues

| Problème observé | Testeuses concernées | Correction prévue | Version |
| --- | --- | --- | --- |
| Le mode doux, rangé dans le profil, n’a pas été trouvé seul | T2, T4 | Le proposer à la fin de « Faire le point » et sur l’accueil | v1.2 |
| Le bouton « Retirer » de la fiche est peu visible | T4 | Bouton plus grand, avec une icône | v1.2 |
| « Sortie rapide » confondu avec une déconnexion | T4 | Courte explication au premier passage | v1.2 |

## Versions

- **v1.1** : version testée (avant).
- **v1.2** : version corrigée après les tests (après).
