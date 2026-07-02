#!/usr/bin/env bash
#
# Guided Car Finder — one-command launcher.
# First run installs everything; every run starts the backend + frontend
# together. Press Ctrl+C to stop both.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"

command -v python3 >/dev/null 2>&1 || { echo "❌ python3 is required (3.9+)"; exit 1; }
command -v node    >/dev/null 2>&1 || { echo "❌ node is required (18+)"; exit 1; }

# --- Backend dependencies (first run only) ---
if [ ! -d "$BACKEND/.venv" ]; then
  echo "📦 Setting up backend (virtualenv + dependencies)…"
  python3 -m venv "$BACKEND/.venv" || { echo "❌ failed to create virtualenv"; exit 1; }
  "$BACKEND/.venv/bin/pip" install -q -r "$BACKEND/requirements.txt" \
    || { echo "❌ backend dependency install failed"; exit 1; }
fi

# --- Frontend dependencies (first run only) ---
if [ ! -d "$FRONTEND/node_modules" ]; then
  echo "📦 Installing frontend dependencies…"
  ( cd "$FRONTEND" && npm install ) || { echo "❌ frontend dependency install failed"; exit 1; }
fi

# --- Start both servers ---
"$BACKEND/.venv/bin/python" -m uvicorn app.main:app --app-dir "$BACKEND" --port 8000 &
BACKEND_PID=$!
( cd "$FRONTEND" && npm run dev ) &
FRONTEND_PID=$!

cleanup() {
  echo ""
  echo "🛑 Stopping servers…"
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null
  wait 2>/dev/null
  exit 0
}
trap cleanup INT TERM

echo ""
echo "✅ Guided Car Finder is starting:"
echo "   • App      → http://localhost:5173"
echo "   • API docs → http://localhost:8000/docs"
echo "   Press Ctrl+C to stop both."
echo ""

wait
