# 02 — Identité visuelle « Librairie »

Un design peut être beau et mauvais s'il n'est pas adapté au sujet. Ce fichier décrit l'identité propre à cette appli. Le sujet : **un catalogue de livres partagé** entre les utilisateurs connectés (tout le monde voit tout et peut ajouter). Les utilisateurs sont des étudiants ; l'appli est présentée à un enseignant (livrable : APK Android).

## Le concept : la reliure et l'étagère

L'univers visuel vient des **objets physiques du livre**, pas des clichés « appli de lecture » :

- **la toile de reliure** (vert bouteille, bordeaux, bleu encre, ocre) donne les couleurs ;
- **le papier** donne les fonds (un blanc légèrement teinté de vert, jamais crème) ;
- **l'encre** donne le texte (presque noir, teinté de vert) ;
- **l'étagère** (dos de livres alignés sur une planche) est le motif signature ;
- **la fiche de catalogue** (ISBN, éditeur, année, pages) donne la structure des métadonnées.

À éviter : crème + terracotta, bois et cuir en texture, parchemin, plumes, fausse typographie manuscrite, livres ouverts en illustration générique.

## Couleurs (rôles)

Tokens définis dans `src/theme/variables.css` (généré, voir `03`). Ne jamais écrire de valeur hexadécimale dans un composant.

| Token | Clair | Sombre | Rôle |
|---|---|---|---|
| `--app-paper` | `#F3F4F1` | `#0E1312` | Fond de l'appli, barres d'outils, listes |
| `--app-surface` | `#FFFFFF` | `#161D1B` | Ce qui se détache du fond : champs, feuilles, modales |
| `--app-ink` | `#1A2120` | `#E3E9E5` | Texte principal, planche de l'étagère |
| `--app-muted` | `#5C6863` | `#9AA6A0` | Texte secondaire, icônes de champ, métadonnées |
| `--app-line` | `#D8DDD9` | `#2A3431` | Séparateurs fins, bordure basse des barres |
| `--ion-color-primary` | `#1F5C4D` | `#8BCDB6` | Toile vert bouteille : action principale, onglet actif, focus, liens |
| `--ion-color-secondary` | `#2C4466` | `#9DB6DD` | Toile bleu encre : action secondaire rare |
| `--ion-color-tertiary` | `#7A2E36` | `#E3A1A8` | Toile bordeaux : mise en avant rare (ex. « nouveauté ») |
| `--ion-color-danger` / `success` / `warning` | sémantiques | sémantiques | États seulement, jamais décoratifs |
| `--app-cloth-1` … `--app-cloth-8` | toiles | toiles désaturées | **Seulement** pour les dos de livres et les couvertures de remplacement |

Contrastes vérifiés : texte ≥ 14:1, texte secondaire ≥ 5,2:1, primaire sur papier ≥ 7:1, bouton primaire ≥ 7,7:1, sémantiques ≥ 5,3:1, dans les deux thèmes.

Règles :
- **Un seul accent par écran** : le vert primaire. Bleu et bordeaux restent exceptionnels.
- Les couvertures de livres sont la seule source de couleurs vives : l'interface autour reste papier et encre.
- En sombre, l'élévation se marque par une surface plus claire (`--app-surface`), pas par une ombre.

## Typographie

| Rôle | Police | Usage |
|---|---|---|
| Voix « livre » | **Literata** (variable, axe de taille optique), via `--app-font-display` | Nom de l'appli, titres d'écran (`ion-title`), **titres de livres**, citations ou résumés mis en avant |
| Interface | **Instrument Sans** (variable), via `--app-font-body` et `--ion-font-family` | Tout le reste : boutons, champs, métadonnées, messages |

Pourquoi : Literata a été dessinée pour la lecture sur écran (c'est la police de Google Play Livres). Elle porte le sujet. Instrument Sans est une grotesque nette et légèrement étroite, distincte d'Inter et de Roboto. Les deux sont **embarquées** (paquets `@fontsource-variable/*`), donc l'APK fonctionne sans charger Google Fonts.

Échelle (tokens dans `src/theme/app.css`) :

| Token | Taille | Usage |
|---|---|---|
| `--app-text-xs` | 12 px | ISBN, mentions légales, compteur |
| `--app-text-sm` | 14 px | Métadonnées (auteur, année, éditeur) |
| `--app-text-md` | 16 px | Texte courant, champs |
| `--app-text-lg` | 20 px | Titre de livre dans une liste (Literata 600) |
| `--app-text-xl` | 26 px | Titre de section, état vide (Literata 600) |
| `--app-text-2xl` | 36 px | Marque, titre sur la fiche d'un livre (Literata 600–700) |

- Classe `.app-display` : Literata, 600, `letter-spacing: -0.015em`, `text-wrap: balance`.
- Classe `.app-numeric` : chiffres tabulaires (prix, années, pages, ISBN alignés).
- Le titre d'un livre est **toujours** en Literata ; l'auteur **toujours** en Instrument Sans, `--app-muted`.
- Les titres d'œuvres ne prennent pas de guillemets dans l'interface : la police suffit à les distinguer.

## Formes

| Token | Valeur | Usage |
|---|---|---|
| `--app-radius-book` | `2px 6px 6px 2px` | **Couvertures** : dos droit à gauche, tranche légèrement arrondie à droite, comme un vrai livre |
| `--app-radius-control` | `8px` | Boutons, champs, sélecteurs |
| `--app-radius-pill` | `999px` | Puces de genre et de filtre uniquement |

Une couverture n'a jamais un arrondi symétrique. Une ombre de couverture est autorisée en clair seulement, courte et basse (`0 1px 2px` + `0 4px 12px` à faible opacité), pour évoquer l'épaisseur. En sombre : aucune ombre, un filet `--app-line` à la place.

## Motifs signature

1. **L'étagère** (`src/components/BookShelf.vue`) : des dos de livres de largeurs et hauteurs variées, en couleurs `--app-cloth-*`, avec des filets dorés, posés sur une planche couleur encre. Un livre penché en fin de rangée. Réservée à la connexion et aux grands états vides. Ne pas la dupliquer ailleurs.
2. **La couverture de remplacement** : quand un livre n'a pas d'image, dessiner une couverture en toile (`--app-cloth-N`, N choisi de façon stable à partir de l'id du livre), avec le titre en Literata clair et un filet. Jamais d'icône « image cassée », jamais de dégradé.
3. **La fiche de catalogue** : sur la page détail, les métadonnées sont une liste libellé → valeur alignée (Éditeur, Année, Pages, ISBN, Genre), en `--app-text-sm`, chiffres tabulaires, séparées par des filets fins. C'est l'équivalent numérique de la fiche cartonnée de bibliothèque.

## Modèles d'écran à suivre

### Liste (catalogue)
- Barre : titre « Catalogue » en Literata, actions à droite (thème, déconnexion) en icônes seules avec `aria-label`.
- Recherche (`ion-searchbar`) et puces de genre défilant horizontalement sous la barre, si utiles.
- Chaque livre : **couverture à gauche** (ratio 2:3, environ 64 × 96 px, `--app-radius-book`), puis titre (Literata, `--app-text-lg`), auteur (muted), et une ligne de métadonnées courte (année, genre). Séparateur fin entre les lignes, **pas de carte**.
- Ajout : bouton flottant `ion-fab` en bas à droite, icône `addOutline`, couleur primaire, avec `aria-label="Ajouter un livre"`.
- États : chargement (squelettes `ion-skeleton-text` à la forme d'une ligne de livre), vide (`libraryOutline` + titre Literata + une phrase + l'action d'ajout), erreur (message clair + « Réessayer »).

### Fiche d'un livre
- Grande couverture en haut (environ 160 × 240 px), alignée à gauche ou centrée seule ; titre en `--app-text-2xl` Literata ; auteur ; puis la fiche de catalogue ; puis le résumé en Instrument Sans 16 px, interligne 1,6, largeur limitée à 65ch.
- Actions de l'auteur de la fiche (modifier, supprimer) dans la barre, en icônes ; la suppression demande une confirmation (`ion-alert`) avec le titre du livre dans le message.
- Mention discrète « Ajouté par … le … » en bas, `--app-text-xs`.

### Formulaire (ajout ou modification)
- Zone de couverture en premier : un emplacement au format livre (2:3) avec `cameraOutline` et le texte « Ajouter une couverture » ; après le choix, l'aperçu à la place, avec « Changer » et « Retirer ».
- Champs `fill="outline"`, libellés flottants, icône de début en `--app-muted` seulement si elle aide.
- Types adaptés : année et pages en `inputmode="numeric"`, prix en `inputmode="decimal"`, ISBN en texte (il peut contenir un X).
- Bouton principal unique en bas : « Ajouter le livre » ou « Enregistrer les modifications ».
- Validation au moment de l'envoi, message sous le champ concerné.

## Vocabulaire de l'interface

| Utiliser | Éviter |
|---|---|
| Catalogue, livre, fiche, couverture | Item, élément, produit, entrée |
| Ajouter le livre | Soumettre, Valider, Créer |
| Auteur, éditeur, année de parution, nombre de pages, ISBN, genre | Champ 1, Info, Données |
| Se connecter / Créer mon compte / Se déconnecter | Login, Sign in, Logout |

Exemples de contenus réalistes pour les tests et les captures : *L'Étranger* (Albert Camus, Gallimard, 1942), *Les Misérables* (Victor Hugo, 1862), *L'Enfant noir* (Camara Laye, Plon, 1953), *Une si longue lettre* (Mariama Bâ, 1979), *Le Petit Prince* (Antoine de Saint-Exupéry, 1943).
