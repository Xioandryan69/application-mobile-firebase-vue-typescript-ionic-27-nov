# 04 — Formulaire d'ajout et de modification, couverture en base64

## Ce qu'on a fait

- `npm install @capacitor/camera@9.0.0 @ionic/pwa-elements`
- Fichiers créés ou modifiés :

| Fichier | Rôle |
|---|---|
| `src/utils/image.ts` | `compressImage` : redimensionne et compresse une image en JPEG base64 |
| `src/services/couverture.service.ts` | `choisirCouverture` : appareil photo ou galerie, puis compression |
| `src/services/livres.service.ts` | Ajout de `getLivre`, `addLivre`, `updateLivre` |
| `src/types/livre.ts` | `LivreInput` (ce que l'utilisateur saisit) et la liste `GENRES` |
| `src/views/LivreFormPage.vue` | Le formulaire (ajout et modification) |
| `src/styles/views/LivreFormPage.css` | Son style |
| `src/router/index.ts` | Routes `/livres/nouveau` et `/livres/:id/modifier` |
| `src/views/LivresPage.vue` | Bouton flottant **+** et bouton « Ajouter le premier livre » |
| `src/views/LivrePage.vue` | Bouton crayon (modifier) |
| `src/main.ts` | `defineCustomElements(window)` (appareil photo dans le navigateur) |
| `firestore.rules` | La règle `update` utilise `get('createdBy', null)` (à republier) |

## Le problème de l'image

- Une photo de téléphone pèse 3 à 5 Mo.
- Un document Firestore est limité à **1 Mo** au total.
- Le base64 grossit les données d'environ **33 %** (4 caractères pour 3 octets).

Il faut donc réduire l'image **avant** de l'enregistrer. Marges : 500 000 caractères dans l'appli, 700 000 dans les règles, 1 Mo pour la limite Firestore.

## `compressImage(src)` (`src/utils/image.ts`)

1. `loadImage` : charge l'image dans un objet `Image`. C'est une `Promise` qui attend `onload` ou `onerror`.
2. Facteur `Math.min(1, 600 / largeur, 900 / hauteur)` : l'image tient dans 600 × 900 px (format 2:3 d'un livre) et n'est **jamais agrandie** (le `1`).
3. Un `<canvas>` créé en mémoire, jamais affiché. `drawImage` y dessine l'image réduite.
4. `canvas.toDataURL('image/jpeg', qualité)` produit `"data:image/jpeg;base64,…"`, utilisable directement dans `<img src>` et stocké tel quel dans Firestore.
5. Boucle de qualité 0,8 → 0,4 : on s'arrête dès que le texte fait moins de 500 000 caractères, sinon on lance une erreur claire.

## `choisirCouverture(source)` (`src/services/couverture.service.ts`)

- Plugin `@capacitor/camera` v9 : `Camera.takePhoto()` (appareil photo) et `Camera.chooseFromGallery()` (galerie). `getPhoto()` est déprécié.
- `targetWidth` / `targetHeight` : le téléphone réduit déjà la photo (Android et iOS seulement).
- `webPath` : une URL lisible par la WebView sur toutes les plateformes, transmise à `compressImage`.
- L'annulation est signalée par une erreur contenant « cancel » : on renvoie `null`, ce n'est pas une vraie erreur.
- `@ionic/pwa-elements` fournit la fenêtre d'appareil photo **dans le navigateur**. Sur Android, c'est l'appareil photo natif.

## Écrire dans Firestore (`src/services/livres.service.ts`)

| Fonction | Firestore | Détail |
|---|---|---|
| `getLivre(id)` | `getDoc` | Lecture unique, pour pré-remplir le formulaire |
| `addLivre(input, user)` | `addDoc` | Firestore génère l'id. On ajoute `createdBy`, `createdByEmail`, `createdAt` |
| `updateLivre(id, input)` | `updateDoc` | Ne modifie que les champs donnés (`createdBy` intact) et ajoute `updatedAt` |

- `serverTimestamp()` : la date est posée par les serveurs de Google, pas par l'horloge du téléphone, qui peut être fausse.
- `LivreInput = Omit<Livre, 'id' | 'createdBy' | 'createdByEmail' | 'createdAt'>` : `Omit` retire des propriétés d'un type.

## Le formulaire (`src/views/LivreFormPage.vue`)

- **Une page, deux usages** : la prop `id?` est absente pour un ajout (`/livres/nouveau`) et présente pour une modification (`/livres/:id/modifier`, pré-remplie dans `onMounted` avec `getLivre` puis `Object.assign`).
- `form` est un `reactive` (un objet dont toutes les propriétés sont réactives). **Tous les champs sont des textes** pendant la saisie, et sont convertis à l'enregistrement.
- `validate()` renvoie un `LivreInput` propre ou `null`, en remplissant `errors` :
  - `parseEntier` : `"1 942"` → `1942`, `""` → `null` (vide, autorisé), `"19a2"` → `undefined` (invalide) ;
  - l'année est comprise entre 1 et `new Date().getFullYear()` ;
  - l'ISBN, sans tirets ni espaces, doit vérifier `^(\d{9}[\dX]|\d{13})$` ;
  - Ionic affiche `error-text` quand le champ a les classes `ion-invalid ion-touched`.
- Valider dans l'appli sert le **confort** ; valider dans les règles sert la **sécurité**. Il faut les deux.
- `openCoverMenu()` : un `actionSheetController` (menu du bas). La valeur `data` de chaque bouton est récupérée avec `onDidDismiss()`. « Retirer » n'apparaît que si une couverture existe : `...(condition ? [bouton] : [])`.
- `handleSubmit()` :
  - modification : `updateLivre` puis `ionRouter.back()` (la fiche se met à jour seule grâce à son écoute) ;
  - ajout : `addLivre` renvoie l'id, puis `navigate('/livres/<id>', 'forward', 'replace')`. `replace` remplace le formulaire dans l'historique, donc le retour ramène au catalogue ;
  - le bouton est désactivé pendant `saving` et `pickingCover`.

## L'ordre des routes

`/livres/nouveau` est déclarée **avant** `/livres/:id`. Le routeur teste les routes dans l'ordre : sinon « nouveau » serait pris pour un id.

## Règles : `get('createdBy', null)`

Lire un champ absent dans les règles provoque une erreur, donc un refus. Les livres créés depuis la console n'ont pas de `createdBy`. `get(champ, défaut)` renvoie `null` si le champ manque.

## Permissions Android

Aucune. Le plugin délègue la photo à l'appli appareil photo du système et la galerie au sélecteur de photos d'Android, ce qui ne demande aucune permission. Il n'en faudrait que pour enregistrer les photos dans la galerie (`saveToGallery: true`), ce qu'on ne fait pas.
