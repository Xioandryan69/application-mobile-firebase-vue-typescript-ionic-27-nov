# 01 — Principes de design (règles générales)

Contexte destiné à une IA qui code des écrans de cette appli. À lire avant toute modification d'interface, avec `02-identite-librairie.md` (le thème) et `03-implementation-ionic.md` (le code).

L'utilisateur a demandé un design de très haut niveau, adapté au thème « librairie », en mode clair et sombre, et qui ne ressemble **pas** à un design généré par une IA. Il ne veut **pas d'explications** sur le design ou le CSS : applique ces règles sans les commenter.

## Ordre de priorité

1. Les mots de l'utilisateur.
2. Le système existant (`src/theme/variables.css`, `src/theme/app.css`, ces fichiers de contexte).
3. Tes propres choix, uniquement pour combler un manque.

Ne jamais créer une couleur, une taille ou un espacement « en dur » qui n'existe pas dans les tokens. S'il en manque un, ajoute-le au système (voir `03`), puis utilise-le.

## Règles mobiles (non négociables)

| Règle | Valeur |
|---|---|
| Cible tactile minimale | 48 × 48 px (Material) ; 44 × 44 pt minimum absolu (Apple) |
| Écart entre deux éléments tactiles | 8 px minimum, 12 à 16 px recommandé |
| Marge latérale d'écran | 16 px (téléphone), 24 px (tablette) |
| Texte courant | 16 px ; 14 px minimum absolu ; interligne 1,4 à 1,6 |
| Contraste du texte | 4,5:1 minimum (WCAG AA) ; 3:1 pour le texte ≥ 18 px gras ou ≥ 24 px |
| Longueur de ligne | 35 à 75 caractères (`max-width` en `ch`) |
| Action principale | Une seule par écran, atteignable au pouce (moitié basse ou bouton flottant) |
| Couleur seule porteuse d'information | Interdit : toujours doubler par une icône, un texte ou une forme |
| Survol (hover) | N'existe pas sur mobile : rien ne doit en dépendre |
| États interactifs | Repos, pressé (`:active` / effet Ionic), focus visible, désactivé, chargement |
| Mouvement | 150 à 250 ms ; animer seulement `transform` et `opacity` ; respecter `prefers-reduced-motion` |

Échelle d'espacement : 4, 8, 12, 16, 24, 32, 48 (tokens `--app-space-1` à `--app-space-7`).

## Ce qui fait « design d'IA » : liste d'interdits

### Couleurs
- Accent indigo ou violet (`#6366f1`, `#8b5cf6`, `#7c3aed`) et dégradé violet-bleu (`#667eea → #764ba2`).
- Crème chaud (`#F4F1EA`) + serif + accent terracotta : le cliché de « l'appli de livres » générée. **Notre palette l'évite volontairement** (papier légèrement verdi, toile vert bouteille).
- Fond quasi noir avec un seul accent néon (vert acide, vermillon).
- Gris neutres pris par défaut : les nôtres sont teintés vers l'accent.
- Accent pastel peu contrasté sur blanc.
- Texte en dégradé, lueurs (`box-shadow: 0 0 80px …`), verre dépoli (glassmorphism) sur chaque panneau, néomorphisme.

### Typographie
- Inter (ou Space Grotesk) partout, pour les titres comme pour le texte.
- Un mot mis en couleur ou en italique dans un titre pour « accrocher ».
- MAJUSCULES pour le texte courant ou les boutons (Ionic `md` met les boutons en majuscules par défaut : c'est corrigé dans `app.css`, ne pas le réactiver).
- Title Case à l'anglaise (« Mes Livres Préférés ») : en français, seule la première lettre prend une majuscule (« Mes livres préférés »).
- Petites étiquettes au-dessus de chaque titre (*eyebrows*), étiquettes en police monospace, chaînes « A · B · C ».
- Toutes les graisses identiques ; police de titre utilisée sous 20 px.

### Mise en page
- Tout centré (titre, texte, boutons empilés au centre). Aligner à gauche ; centrer seulement un état vide très court, et encore.
- Des cartes partout : bordure + ombre + arrondi sur chaque bloc. Test : si on enlève bordure, fond, ombre et arrondi et que la compréhension ou l'interaction n'en souffre pas, ce n'était pas une carte. Préférer sections, séparateurs fins, listes.
- Le même `border-radius: 12px` sur tout. Nos rayons ont un rôle (voir `02`).
- Une barre colorée sur le bord gauche des cartes (`border-left: 4px solid`), sauf si elle encode un état réel.
- Trois cartes égales côte à côte ; des grilles de cartes identiques.
- Numérotation 01 / 02 / 03 quand l'ordre n'est pas une information.
- Grandes icônes rondes au-dessus de chaque titre.
- Une section « héro » plein écran (`100vh`).
- Deux boutons d'action de même poids côte à côte.

### Composants et contenu
- **Emojis dans l'interface : strictement interdits.** Utiliser Ionicons (`ionicons/icons`), en variante `Outline` de manière cohérente. Ne jamais mélanger contour, plein et emoji.
- Faux contenus : « Lorem ipsum », « John Doe », prix ronds (10,00 €), « Livre 1 / Livre 2 ». Utiliser de vrais titres, auteurs, éditeurs et formats.
- Spinners, toasts et modales Ionic laissés tels quels sans les accorder au thème.
- Animation d'apparition (fondu + glissement) sur chaque section ; animations en boucle sans raison d'être.
- Verbes creux (« Explorez », « Découvrez l'univers », « Libérez »). Écrire l'action exacte : « Ajouter le livre », « Enregistrer », « Se connecter ».

## Ce qu'on fait à la place

- **Une seule chose mémorable par écran**, tout le reste calme. Sur la connexion : l'étagère de dos de livres. Sur la liste : les couvertures. Sur la fiche : la grande couverture et le titre en Literata.
- **La hiérarchie vient de la taille, de la graisse et de l'espace**, pas de la couleur. Graisses : 700 pour la marque, 600 pour les titres, 400 pour le texte.
- **Des images réelles mènent** : dans une librairie, les couvertures portent la couleur. L'interface reste neutre pour ne pas leur faire concurrence.
- **Les détails du métier comme contenu** (ISBN, éditeur, année, nombre de pages, format, genre), pas comme décoration.
- **Le mode sombre est conçu, pas inversé** : surfaces légèrement plus claires que le fond pour l'élévation (pas d'ombres), accent éclairci pour garder le contraste, couleurs de toile désaturées.
- **Ton** : vouvoiement, phrases courtes et actives, en français correct (accents, espaces insécables avant `:` `?` `!` quand c'est possible). Les erreurs disent ce qui s'est passé et comment corriger, sans s'excuser.

## Avant de déclarer un écran terminé

1. `npx eslint src`, `npx prettier --check "src/**/*.{ts,vue}"` et `npm run build` passent.
2. Une capture à 390 × 844 en clair **et** en sombre (méthode dans `03`), sans erreur console.
3. Aucune couleur littérale dans un composant ; aucun emoji ; aucune majuscule forcée.
4. Chaque élément tactile fait au moins 48 px ; le focus est visible.
5. Un état vide, un état de chargement et un état d'erreur sont dessinés pour chaque liste ou formulaire.

## Sources consultées

- Anthropic, compétence « frontend-design » : https://github.com/anthropics/skills/tree/main/skills/frontend-design
- Refero, « anti-ai-slop » : https://github.com/referodesign/refero_skill
- Laith0003, ux-skill, « Anti-AI slop ban list » : https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list
- spellbook, « app-ui-design » (règles mobiles chiffrées) : https://github.com/majiayu000/spellbook
- Apple Human Interface Guidelines et Material Design 3 (cibles tactiles, échelles typographiques)
