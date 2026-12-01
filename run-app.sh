#!/usr/bin/env bash
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$PROJECT_ROOT/backend"
MOBILE_DIR="$PROJECT_ROOT/mobile"

PIDS=()

cleanup() {
  echo ""
  echo "Arrêt des services applicatifs..."
  for pid in "${PIDS[@]:-}"; do
    if kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
    fi
  done
  wait 2>/dev/null || true
  echo " Services arrêtés."
}

trap cleanup EXIT INT TERM

echo "🐘 1. Démarrage de PostgreSQL (Docker Compose)..."
cd "$PROJECT_ROOT"
docker compose up -d

echo " Attente que PostgreSQL soit prêt..."
until docker exec app_taches_postgres pg_isready -U app_user -d app_taches_db >/dev/null 2>&1; do
  sleep 1
done
echo " PostgreSQL est prêt (port hôte : 5433)."

echo " 2. Démarrage du Backend..."
cd "$BACKEND_DIR"
if [ ! -f ".env" ]; then
  echo "  Attention : aucun fichier backend/.env trouvé. Assure-toi que DATABASE_URL et Firebase Admin sont configurés."
fi
npm run dev &
PIDS+=($!)

echo " 3. Démarrage de l'application Mobile (Ionic / Vue / Vite)..."
cd "$MOBILE_DIR"
npm run dev -- --host &
PIDS+=($!)

echo ""
echo "=========================================================="
echo "✨ Application en cours d'exécution !"
echo " - PostgreSQL : localhost:5433 (DB: app_taches_db)"
echo " - Backend    : http://localhost:3000"
echo " - Mobile Web : http://localhost:5173 (ou port affiché par Vite)"
echo "Appuie sur Ctrl+C pour arrêter le Backend et le Frontend."
echo "=========================================================="

wait