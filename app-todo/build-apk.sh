#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MOBILE_DIR="$PROJECT_ROOT/mobile"
BUILD_TYPE="${1:-debug}" # 'debug' (défaut) ou 'release'

if [[ "$BUILD_TYPE" != "debug" && "$BUILD_TYPE" != "release" ]]; then
  echo " Usage : $0 [debug|release]"
  exit 1
fi

cd "$MOBILE_DIR"

echo " 1. Build du frontend (Vue + TypeScript + Vite)..."
npm run build

if [ ! -d "$MOBILE_DIR/android" ]; then
  echo " 2. Initialisation de la plateforme Android avec Capacitor..."
  npx cap add android
else
  echo " 2. Plateforme Android déjà présente."
fi

echo " 3. Synchronisation des assets web vers Android..."
npx cap sync android

echo " 4. Compilation de l'APK ($BUILD_TYPE) via Gradle..."
cd "$MOBILE_DIR/android"
chmod +x ./gradlew

if [ "$BUILD_TYPE" = "release" ]; then
  ./gradlew assembleRelease
  APK_PATH="$MOBILE_DIR/android/app/build/outputs/apk/release/app-release-unsigned.apk"
else
  ./gradlew assembleDebug
  APK_PATH="$MOBILE_DIR/android/app/build/outputs/apk/debug/app-debug.apk"
fi

echo ""
echo "=========================================================="
if [ -f "$APK_PATH" ]; then
  echo "APK généré avec succès !"
  echo " Fichier : $APK_PATH"
  if [ "$BUILD_TYPE" = "release" ]; then
    echo "  Note : l'APK release n'est pas signé. Utilise apksigner / zipalign avant distribution."
  fi
else
  echo "  Build terminé, vérifie app/build/outputs/apk/ pour localiser le fichier .apk."
fi
echo "=========================================================="