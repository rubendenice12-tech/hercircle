# Site vitrine hercircle sous WordPress

Le site vitrine est un **thème WordPress sur mesure** (`hercircle/`). La page d’accueil est une page WordPress composée de blocs « HTML personnalisé », modifiable depuis l’éditeur. L’application web, le chatbot et l’API restent sur https://hercircle-eight.vercel.app.

| Fichier | Rôle |
| --- | --- |
| `hercircle/style.css` | En-tête du thème |
| `hercircle/functions.php` | Styles, scripts, création de la page « Accueil » à l’activation |
| `hercircle/header.php`, `footer.php` | En-tête (menu, sortie rapide, thème nuit) et pied de page |
| `hercircle/front-page.php` | Page d’accueil |
| `hercircle/content/accueil.html` | Les 12 sections, en blocs WordPress |
| `hercircle/assets/site.js` | Animations et interactions (démonstration du Relais, témoignages, tarifs, thème nuit, sortie rapide) |
| `blueprint.json` | Installation automatique dans WordPress Playground |

## Voir le site

- En ligne (WordPress Playground, chargement d’environ 20 secondes) : https://hercircle-eight.vercel.app/wordpress
- Administration : ajouter `/wp-admin` dans Playground (identifiant `admin`, mot de passe `password`, propres à Playground).

## Installer sur un hébergement WordPress

1. Compresser le dossier `hercircle/` en `hercircle.zip`.
2. Dans WordPress : Apparence > Thèmes > Ajouter > Téléverser, puis Activer.
3. La page « Accueil » est créée et définie comme page d’accueil.
