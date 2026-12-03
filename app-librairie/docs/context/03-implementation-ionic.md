# 03 — Mise en œuvre dans Ionic + Vue

Comment le système de design est câblé, et comment le respecter en écrivant du code.

## Fichiers

| Fichier | Contenu | Modifier ? |
|---|---|---|
| `scripts/gen-theme.mjs` | Source des couleurs (clair + sombre) et générateur | **Oui**, pour toute couleur |
| `src/theme/variables.css` | Toutes les variables de couleur Ionic + tokens `--app-*` de couleur | **Non** : généré |
| `src/theme/app.css` | Polices, échelle typographique, espacements, rayons, mouvement, réglages globaux des composants Ionic, classes utilitaires | Oui, avec parcimonie |
| `src/main.ts` | Ordre des imports CSS (Ionic → polices → `variables.css` → `app.css`) et `initTheme()` | Rarement |
| `src/composables/useTheme.ts` | Mode de thème `system` / `light` / `dark`, mémorisé dans `localStorage` | Rarement |
| `src/components/ThemeToggle.vue` | Bouton d'icône qui fait tourner les trois modes | Non |
| `src/components/BookShelf.vue` | Le motif d'étagère | Non |
| `src/components/BookCover.vue` | Couverture (image base64 ou toile de remplacement) | Rarement |
| `src/styles/views/*.css`, `src/styles/components/*.css` | Le CSS de chaque page et composant (un fichier par `.vue`, même nom) | Oui |

## Où écrire le CSS d'un composant

**Jamais dans le `.vue`** : l'utilisateur veut le style dans des fichiers séparés. Chaque `.vue` se termine par une seule ligne qui charge son fichier, en gardant `scoped` :

```vue
<style scoped src="../styles/views/LivresPage.css"></style>
```

- Une page `src/views/X.vue` a son style dans `src/styles/views/X.css` ; un composant `src/components/Y.vue` dans `src/styles/components/Y.css`.
- Un composant sans style n'a pas de balise `<style>`.
- Le CSS global (thème, polices, réglages Ionic) reste dans `src/theme/`.

Régénérer les couleurs après avoir modifié le script :

```bash
export PATH=$HOME/.nvm/versions/node/v24.14.0/bin:$PATH
node scripts/gen-theme.mjs > src/theme/variables.css
```

Le script calcule automatiquement les variantes Ionic `-rgb`, `-contrast-rgb`, `-shade` (12 % de noir), `-tint` (10 % de blanc) et les paliers `--ion-background-color-step-*`, `--ion-color-step-*` et `--ion-text-color-step-*` (de 50 à 950). Ces paliers sont obligatoires : beaucoup de composants Ionic s'en servent, et en clair Ionic ne les définit pas lui-même. Après chaque changement, revérifier les contrastes (≥ 4,5:1 pour le texte).

## Mécanisme clair / sombre

On n'importe **pas** les palettes `@ionic/vue/css/palettes/dark.*.css` : notre fichier les remplace. Structure :

```css
:root { /* toutes les valeurs claires */ color-scheme: light; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) { /* valeurs sombres */ color-scheme: dark; }
}
:root[data-theme='dark'] { /* mêmes valeurs sombres */ color-scheme: dark; }
```

- Mode `system` : aucun attribut sur `<html>`, le système décide.
- Mode `light` ou `dark` : `useTheme` pose `data-theme` sur `<html>`.
- Conséquence : **un composant ne doit jamais écrire de règle dans un bloc `@media (prefers-color-scheme)` ou `[data-theme]`**. Il utilise des tokens, et les tokens changent seuls.

## Utiliser les tokens dans un composant

```css
/* src/styles/components/BookRow.css */
.book {
  display: flex;
  gap: var(--app-space-4);
  padding-block: var(--app-space-3);
  border-bottom: 1px solid var(--app-line);
}
.book__title {
  font-family: var(--app-font-display);
  font-size: var(--app-text-lg);
}
.book__author {
  color: var(--app-muted);
  font-size: var(--app-text-sm);
}
```

- Couleurs : `var(--app-*)` ou `var(--ion-color-*)`. Transparence : `rgb(var(--ion-color-primary-rgb) / 0.12)`.
- Composants Ionic : passer par leurs propriétés CSS (`--background`, `--color`, `--border-radius`…) ou l'attribut `color="primary|medium|danger"`, pas par des sélecteurs internes.
- Espacements : `gap` en flex ou grid plutôt que des marges entre frères.
- Nommage des classes : BEM simple dans des styles `scoped` (`.login__form`, `.book__title`).
- Icônes : `import { xxxOutline } from 'ionicons/icons'`, `<ion-icon :icon="xxxOutline" />`. Bouton d'icône seule : `slot="icon-only"`, avec `aria-label` et `title`. Icône décorative : `aria-hidden="true"`.

## Pièges Ionic connus

- **Mode `md` sur Android** (et dans le navigateur de bureau) : `ion-button` et `ion-segment-button` sont en MAJUSCULES par défaut. C'est neutralisé dans `app.css` (`text-transform: none`).
- `fill="outline"` sur `ion-input` ne s'applique qu'en mode `md`. C'est le mode utilisé par l'APK Android.
- Une barre sans filet en bas : `<ion-header class="ion-no-border">`. Le filet par défaut des barres vient de `--border-width: 0 0 1px` dans `app.css`.
- `rgba()` n'accepte pas une variable hexadécimale : utiliser les variables `-rgb`.
- Les variables CSS ne marchent pas dans les conditions `@media`.
- Une `ion-page` doit être la racine de chaque vue routée, sinon les transitions cassent.
- Polices : les noms de famille sont `'Literata Variable'` et `'Instrument Sans Variable'` (paquets fontsource). Literata est importée avec l'axe de taille optique (`opsz.css`).

## Vérifier visuellement (une fois par écran modifié)

Chromium est installé (`/snap/bin/chromium`) et `@playwright/test` est dans les dépendances de développement. Méthode :

1. `npm run build`, puis `npx vite preview --port 4317 --strictPort` en arrière-plan.
2. Un script Playwright placé **dans `app-librairie/`** (pour qu'il trouve `@playwright/test`) qui lance `chromium.launch({ executablePath: '/snap/bin/chromium' })`, ouvre une page de 390 × 844 avec `deviceScaleFactor: 2` et `colorScheme: 'light'` puis `'dark'`, va sur la route voulue, capture l'écran et relève les erreurs console.
3. Supprimer le script, arrêter le serveur et effacer `dist/` ensuite.

Les routes protégées (`/livres`…) demandent une session Firebase : pour les capturer, se connecter dans le script avec un compte de test, ou capturer un état vide.

## Environnement

- Node 24 obligatoire (Capacitor 9) : `export PATH=$HOME/.nvm/versions/node/v24.14.0/bin:$PATH`. `nvm use` est bloqué par un `prefix` dans `~/.npmrc`, qui appartient à l'utilisateur : ne pas le modifier.
- Avant de rendre la main : `npx eslint src`, `npx prettier --check "src/**/*.{ts,vue}"`, `npm run build`.
