# 06 — Génération de l'APK (logo, signature, release)

## Ce qu'on a fait

| Élément | Fichier(s) |
|---|---|
| Plateforme Android | `npm install @capacitor/android@9.0.0`, puis `npx cap add android` → dossier `android/` |
| Logo et écran de démarrage | Sources dans `assets/` (dessinées par `scripts/render-assets.mjs`), déclinées par `@capacitor/assets` |
| Icône des notifications | `android/app/src/main/res/drawable/ic_stat_livre.xml` + `capacitor.config.ts` |
| Signature release | Clé `android/keystore/librairie-release.jks` + `android/keystore.properties` (**hors Git**) + `android/app/build.gradle` |
| Livrable | `release/Librairie-1.0.apk` |

## La chaîne de build

```
src/ (Vue + TS) ──npm run build──► dist/ (HTML, CSS, JS)
                                     │ npx cap sync android
                                     ▼
                     android/app/src/main/assets/public/  (le site copié dans le projet Android)
                                     │ ./gradlew assembleRelease
                                     ▼
                     android/app/build/outputs/apk/release/app-release.apk ──► release/Librairie-1.0.apk
```

1. `npm run build` : `vue-tsc` vérifie les types, puis Vite compile l'appli dans `dist/`.
2. `npx cap sync android` : copie `dist/` dans le projet Android, et branche les plugins (camera, local-notifications…).
3. `./gradlew assembleRelease` : Gradle, l'outil de build Android, compile le projet natif et produit l'APK. Il faut Java 21 et le SDK Android (`ANDROID_HOME=$HOME/Android/Sdk`).

Commandes complètes :

```bash
cd app-librairie
export PATH=$HOME/.nvm/versions/node/v24.14.0/bin:$PATH
npm run build
npx cap sync android
cd android && ANDROID_HOME=$HOME/Android/Sdk ./gradlew assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../release/Librairie-1.0.apk
```

Le premier build télécharge Gradle et ses dépendances (environ 4 minutes). Les suivants prennent environ 1 minute.

## Debug ou release ?

| | Debug (`assembleDebug`) | Release (`assembleRelease`) |
|---|---|---|
| Signature | Clé de debug automatique, la même pour tout le monde | **Notre** clé |
| Taille | ~12 Mo | ~5 Mo (R8 retire le code inutilisé : `minifyEnabled true`) |
| Usage | Tester pendant le développement | Le livrable |

Android refuse de remplacer une appli par une version signée avec une autre clé : il faut désinstaller la version debug avant d'installer la release.

## La signature

- Une APK doit être **signée** pour s'installer. La signature prouve que les mises à jour viennent du même auteur.
- Clé créée avec `keytool -genkeypair … -keystore keystore/librairie-release.jks -alias librairie -keyalg RSA -keysize 2048 -validity 10000`.
- `build.gradle` lit `keystore.properties` et applique `signingConfigs.release` au build release. Sans le fichier, le build release n'est simplement pas signé.
- `keystore/` et `keystore.properties` sont dans `android/.gitignore` : un mot de passe ne va jamais sur GitHub.
- **À sauvegarder ailleurs** : sans cette clé, impossible de publier une mise à jour installable par-dessus la version 1.0.
- Vérification : `apksigner verify -v release/Librairie-1.0.apk` (`Verified using v2 scheme: true`).

## Le logo

- Concept : l'étagère de la page de connexion (dos de livres crème et ocre) sur la toile vert bouteille.
- `scripts/render-assets.mjs` dessine les sources en SVG et les fait rendre en PNG par Chromium : `icon-only`, `icon-foreground`, `icon-background` (1024 px), `splash` et `splash-dark` (2732 px).
- `npx capacitor-assets generate --android` décline ces sources en 74 images (toutes densités d'écran, icône adaptative, écrans clair et sombre).
- **Icône adaptative** (Android 8+) : un premier plan et un arrière-plan séparés. Le lanceur les découpe à sa forme (rond, carré arrondi…), d'où un dessin centré dans la zone sûre.
- **Icône des notifications** : Android exige une silhouette **blanche** sur fond transparent, qu'il teinte lui-même (sinon il affiche un carré blanc). D'où le vecteur `ic_stat_livre.xml`, déclaré dans `capacitor.config.ts` (`plugins.LocalNotifications.smallIcon`).

## Permissions

- Notifications : `POST_NOTIFICATIONS` (Android 13+), déclarée par le plugin lui-même.
- Appareil photo et galerie : aucune (intents système et sélecteur de photos).
- Internet : déclarée par Capacitor.

## Installer sur le téléphone

- Par câble : `adb install release/Librairie-1.0.apk`. Sur Xiaomi, il faut activer « Installer via USB » dans les options développeur.
- Sinon : copier l'APK sur le téléphone (`adb push … /sdcard/Download/`), puis l'ouvrir depuis l'appli Fichiers.
