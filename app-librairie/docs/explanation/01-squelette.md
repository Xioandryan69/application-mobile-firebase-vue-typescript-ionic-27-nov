# 01 — Squelette du projet (Ionic + Vue + Capacitor)

## Ce qu'on a fait

1. Réorganisation du dépôt :
   - l'ancienne appli de tâches est déplacée dans `app-todo/` avec `git mv` (l'historique Git est conservé) ;
   - `backend/node_modules` est supprimé et un `.gitignore` racine ignore `node_modules/` et `dist/`.
2. Génération de l'appli avec le CLI Ionic (modèle officiel « page vide ») :
   ```bash
   npx @ionic/cli start app-librairie blank --type=vue --capacitor
   ```
3. Initialisation de Capacitor :
   ```bash
   npx cap init "Librairie" com.librairie.app --web-dir=dist
   ```
4. Ajout de `.nvmrc` contenant `24` : Capacitor 9 exige Node 24 ou plus.

## Lancer l'appli

```bash
cd app-librairie
export PATH=$HOME/.nvm/versions/node/v24.14.0/bin:$PATH   # Node 24 pour ce terminal
npm run dev
```

La ligne `export PATH` est nécessaire parce que `nvm use` est bloqué par un réglage `prefix` dans `~/.npmrc`.

## Comment l'appli démarre

| Ordre | Fichier | Rôle |
|---|---|---|
| 1 | `index.html` | La seule page HTML. Elle contient `<div id="app">` et charge `src/main.ts` |
| 2 | `src/main.ts` | `createApp(App)` crée l'appli Vue, `.use(IonicVue)` active les composants Ionic, `.use(router)` active la navigation, les `import '@ionic/vue/css/...'` chargent les styles, puis `router.isReady().then(() => app.mount('#app'))` monte l'appli une fois que le routeur sait quelle page afficher |
| 3 | `src/App.vue` | La coque : `<ion-app>` est la racine Ionic obligatoire, `<ion-router-outlet />` est l'emplacement où s'affiche la page courante, avec les animations mobiles |
| 4 | `src/router/index.ts` | La table des routes (URL → page) |

## Structure d'une page Ionic

```html
<ion-page>        <!-- une "page" au sens mobile -->
  <ion-header>    <!-- barre du haut : titre, boutons -->
  <ion-content>   <!-- zone qui défile : le contenu -->
</ion-page>
```

## Fichiers de configuration

| Fichier | Rôle |
|---|---|
| `package.json` | Dépendances et scripts (`npm run dev`, `npm run build`) |
| `capacitor.config.ts` | `appId` (identifiant Android unique `com.librairie.app`), `appName`, et `webDir: 'dist'` (le dossier du site compilé à emballer dans l'APK) |
| `vite.config.ts` | L'outil de build. L'alias `@` désigne `src/` |
| `tsconfig*.json` | Les réglages TypeScript |
| `eslint.config.js`, `.prettierignore`, `playwright.config.ts` | Qualité du code et tests, fournis par le modèle |

## Le principe de Capacitor

L'appli est un **site web** (HTML, CSS, JS compilés dans `dist/`). Capacitor crée un vrai projet Android contenant une **WebView**, un navigateur plein écran sans barre d'adresse, qui affiche ce site. Il donne aussi accès aux fonctions du téléphone (appareil photo, notifications) via des **plugins**.
