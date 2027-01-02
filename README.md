# hercircle · prototype

**Un cercle de soutien, à chaque étape.**

hercircle est une application consacrée d’abord à la santé mentale des femmes, principalement de 18 à 45 ans. Elle les aide à trouver vite le bon professionnel, à échanger entre femmes et à savoir quoi faire en cas de violences. Ce dépôt contient le prototype réalisé pour la SAE « Développement d’un projet digital » (BUT Techniques de Commercialisation, 3e année, 2026-2027).

> Prototype étudiant. Toutes les données (professionnels, adresses, téléphones) sont **fictives**. hercircle n’est pas un service d’urgence : en cas de danger, appelez le 15, le 17 ou le 112, le 3919 pour les violences, ou le 3114 en cas de détresse.

## En ligne

- Site vitrine : https://hercircle-eight.vercel.app
- Application web : https://hercircle-eight.vercel.app/app
- API : https://hercircle-eight.vercel.app/api/health

## Ce qu’il contient

| Livrable | Adresse | Contenu |
| --- | --- | --- |
| Site vitrine | `/` | Accueil, Comment ça marche, Ressources, Entreprises et mutuelles, Professionnels, Tarifs, Contact |
| Application web | `/app` | Accueil, Accompagnements, Faire le point, Résumé, Fiche, Professionnels, Rendez-vous, Violences, Forum, Groupes de parole, Ressources, Premium, Profil |
| Chatbot | bouton « Une question ? » dans l’application | Réponses écrites à l’avance, sans intelligence artificielle ; la sécurité passe avant tout |
| API | `/api/*` | Node.js et Express, données JSON fictives |

Le bouton **« Besoin d’aide maintenant »** reste visible sur chaque écran de l’application.

## Mise à jour du 2 janvier 2027 : alignement sur le dossier

- Positionnement : la santé mentale des femmes d’abord, service réservé aux majeures.
- Rubrique **Violences** : numéros (17, 112, 114, 3919, 116 006), démarches pour porter plainte étape par étape. Aucune photo ni récit n’est enregistré (analyse d’impact, partie 3.6) : pour garder des preuves, l’application oriente vers Mémo de Vie (France Victimes).
- Annuaire : bouton vers Doctolib, gynécologues partenaires à Cannes avec créneaux réservés (fictifs). Un partenariat ne change jamais l’ordre des résultats.
- Forum et groupes de parole : salon et groupes suggérés d’après « Faire le point », tous restent ouverts.
- Premium à 7,99 € par mois ou 59,99 € par an : articles choisis, parcours personnalisé, rappels. Activation simulée, bouton « Résilier votre contrat ».
- Le suivi du cycle est remplacé par des articles sourcés (règles, contraception, vie sexuelle).
- Chatbot Cora : il se présente comme un assistant automatique, sans IA, et répond sur les violences.

## Nouveautés de la version 1.1

**Site vitrine**
- Démonstration interactive du Relais : un téléphone montre l’écran de chaque étape (défilement automatique ou au clic).
- Chiffres clés animés, témoignages (fictifs) en carrousel, tarifs mensuels ou annuels, rubrique active surlignée dans le menu.
- Animations à l’apparition, bandeau final, pied de page complet.

**Application**
- Accueil en tableau de bord : prochaine étape du Relais, progression en 4 étapes, lectures conseillées.
- Suivi de l’humeur : un geste par jour, courbe des 7 derniers jours, message adapté.
- Exercice de respiration guidée (une minute, 5 cycles).
- Faire le point : passage automatique à la question suivante, touches 1 à 4, messages rassurants.
- Fiche : brouillon gardé automatiquement, questions suggérées selon la situation, copie en un geste, compteur de caractères.
- Professionnels : recherche par nom ou ville, filtres rapides (remboursé, téléconsultation, thèmes), tri par tarif ou disponibilité, favoris.
- Ressources : recherche, filtres par thème, articles lus et enregistrés, barre de lecture, « À lire ensuite ».
- Suivi : frise d’avancement, rappel à ajouter à son agenda (fichier .ics créé sur l’appareil).
- Chatbot « Cora » : indicateur de saisie, suggestions après chaque réponse, avis sur les réponses, conversation gardée dans l’onglet, nouvelles réponses (remboursement, solitude).
- Profil : prénom facultatif, thème clair, nuit ou automatique, texte plus grand, moins d’animations, statistiques du parcours.

**Pour toutes**
- Sortie rapide : bouton ou trois appuis sur Échap, pour quitter le site immédiatement.
- Thème nuit, installation sur l’écran d’accueil du téléphone (« Mon espace »), notifications à l’écran.
- Tout reste sur l’appareil (localStorage) ; rien n’est envoyé sans action de l’utilisatrice.

## Technique (partie 7.6 du dossier)

| Élément | Prototype |
| --- | --- |
| Interface | React 18 et Vite |
| API | Node.js et Express |
| Données | Fichiers JSON fictifs (`server/data`) |
| Chatbot | Réponses scénarisées (`server/lib/chatbot.js`) |
| Paiement | Simulé |
| Hébergement | Vercel (site et API sur la même adresse) |

```
api/index.js          point d’entrée Vercel de l’API
server/app.js         routes de l’API
server/lib/           sessions, limite d’essais, stockage, chatbot
server/data/          questions, professionnels et articles fictifs
src/site/             site vitrine
src/app/              écrans de l’application
src/components/       bouton d’aide et chatbot
tests/api.test.js     tests automatiques de l’API
docs/                 protocole et résultats des tests utilisatrices
```

## Points d’accès de l’API (partie 7.7)

| Méthode et adresse | Rôle | Accès |
| --- | --- | --- |
| `POST /api/auth/login` | Ouvrir une session (`{"mode":"guest"}` ou e-mail et mot de passe) | Public, 10 essais par 15 minutes |
| `POST /api/checkins` | Enregistrer « Mon point » | Utilisatrice |
| `POST /api/summaries` | Créer la fiche | Utilisatrice |
| `GET /api/professionals` | Chercher un professionnel (`city`, `profession`, `theme`, `reimbursed`) | Public |
| `POST /api/referrals` | Enregistrer une orientation | Utilisatrice |
| `POST /api/followups` | Répondre au suivi (`oui`, `non`, `plus-tard`) | Utilisatrice |
| `POST /api/chat` | Échanger avec le chatbot | Utilisatrice |
| `DELETE /api/me` | Supprimer le compte et les données | Utilisatrice |
| `GET /api/resources` | Articles relus et datés (complément) | Public |
| `GET /api/health` | Vérifier que l’API répond | Public |

Exemple (données fictives) :

```http
POST /api/referrals
Authorization: Bearer <jeton>
Content-Type: application/json

{ "checkinId": "demo-12", "profession": "psychologue", "city": "Lyon" }
```

```http
201 Created

{ "id": "ref-3f9a1c2b", "status": "pending", "followUpInDays": 7 }
```

| Code | Signification |
| --- | --- |
| 200 ou 201 | Demande réussie |
| 204 | Suppression réussie |
| 400 | Information manquante ou incorrecte |
| 401 | Connexion nécessaire |
| 403 | Accès refusé |
| 429 | Trop de demandes |
| 500 | Erreur du serveur |

## Sécurité (partie 7.8)

- Échanges chiffrés en HTTPS (Vercel).
- Mots de passe hachés avec scrypt, jamais stockés en clair (`server/lib/auth.js`).
- Sessions signées (HMAC SHA-256) qui expirent après 30 minutes ; essais de connexion limités.
- Vérification de la session à chaque demande protégée.
- Messages d’erreur sans information personnelle.
- Aucune clé secrète dans le code : la clé de session vient de la variable `SESSION_SECRET`.
- En-têtes de sécurité (CSP, `X-Frame-Options`, `nosniff`) dans `vercel.json`.

Limites connues du prototype : les données de l’API sont gardées en mémoire et peuvent disparaître quand le serveur redémarre. La version commerciale prévoit une base chiffrée chez un hébergeur certifié HDS.

## Lancer en local

Il faut Node.js 20 ou plus récent.

```bash
npm install
cp .env.example .env    # puis remplir SESSION_SECRET (facultatif en local)
npm run dev             # site sur http://localhost:5173, API sur http://localhost:3001
npm test                # tests automatiques de l’API
```

## Mettre en ligne

1. Importer ce dépôt GitHub dans Vercel (« Add New… > Project »).
2. Dans *Settings > Environment Variables*, ajouter `SESSION_SECRET` (au moins 32 caractères aléatoires).
3. Déployer. Chaque envoi sur la branche `main` met le site à jour.

## Équipe

Joyan Amraoui, Ruben Cittadini, Cassandra Chauvet, Baptiste Costa, Candice Foix, Tristan Glaumot-Jean, Serena Macri, Justine Van Quackebeke.
