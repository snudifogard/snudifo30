# SNUDI-FO 30 — Correctif V3.18 : bouton horizontal administrable

## Objet

Un bouton horizontal peut désormais apparaître sur l'accueil **entre le bandeau illustré et « Accès rapides »**. Son texte, son lien, sa couleur de fond, sa couleur de texte et son affichage sont personnalisables depuis l'administration, rubrique **Accueil**.

Le bouton est initialement **masqué** afin de ne pas afficher de lien fictif : il devient visible après sa première configuration et publication depuis l'espace Admin.

## Installation sur GitHub Pages

Sur le dépôt `snudifogard/snudifo30` (branche `main`) :

1. Effectuer une sauvegarde du dépôt avant installation (GitHub : **Code → Download ZIP**).
2. Télécharger le ZIP de mise à jour V3.18 puis le décompresser sur l'ordinateur.
3. À la **racine** du dépôt, remplacer uniquement les fichiers existants suivants :
   - `index.html`
   - `admin.html`
   - `sw.js`
4. À la **racine** du dépôt, ajouter les nouveaux fichiers :
   - `home-button.js`
   - `home-button-admin.js`
   - `home-button.css`
5. Dans le dossier **`content/`**, ajouter **`home-button.json`**. Ne pas le mettre à la racine.
6. Valider sur `main` et attendre le déploiement GitHub Pages.
7. Ouvrir `https://snudifogard.github.io/snudifo30/admin.html`, se connecter avec le jeton habituel, puis choisir l'onglet **Accueil**.

**Important :** ne remplacer **aucun** de ces fichiers : `content/news.json`, `content/events.json`, `content/tools.json`, `content/home.json` (bandeau). Ne pas toucher aux dossiers `media/` et `assets/`. Ils ne figurent pas dans ce correctif.

## Réglage du bouton

Dans **Admin → Accueil**, sous la partie « Image du bandeau », apparaît « Bouton sous le bandeau ».

- Activer **Afficher le bouton sur l’accueil**.
- Saisir le **texte** du bouton (140 caractères maximum).
- Saisir le **lien** :
  - Adresse externe HTTPS : `https://snudifo30.web.app/`
  - Page interne de l'application : `app:actualites`, `app:calendrier`, `app:outils`, `app:contact`, `app:adhesion`…
  - Fichier interne : `./installer.html`.
- Choisir **la couleur de fond et la couleur du texte** avec les sélecteurs.
- Vérifier l'aperçu.
- Cliquer **Publier le bouton sur GitHub**.

Pour le retirer provisoirement : décocher **Afficher le bouton sur l’accueil**, puis republier. La configuration reste enregistrée : il sera possible de le réactiver plus tard.

Le bouton externe s'ouvre dans un nouvel onglet. Un lien `app:...` utilise directement la navigation existante de SNUDI-FO 30.

## Stockage et compatibilité

La nouvelle configuration est enregistrée dans `content/home-button.json`, **séparément de** `content/home.json` (bandeau). Modifier ou remplacer le bandeau n'efface donc pas les réglages du bouton, et inversement.

La publication utilise le **jeton GitHub actuel** via l'administration existante ; aucune autre permission n'est nécessaire si le jeton dispose déjà de `Contents: Read and write` sur le dépôt. Le jeton n'est pas conservé dans les nouveaux fichiers ni le navigateur.

Les modifications apparaissent pour les collègues après le déploiement GitHub Pages et l'actualisation de l'application. L'icône « Actualiser » de l'en-tête relit aussi les réglages du bouton.

À l'avenir, en cas de réinstallation de l'application complète, **ne pas écraser** `content/home-button.json` si des réglages ont été publiés.

## Vérification

Ce correctif est conçu à partir de la structure publique de `snudifogard/snudifo30` (V3.17 publique / administration V3.12). Les fonctions du nouveau bouton et la simulation d'une publication GitHub ont été testées en navigateur. La première publication réelle devra être vérifiée sur le dépôt du syndicat.
