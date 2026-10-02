#!/bin/sh
set -e
# Migrations run before the app starts; bootstrap + seed run inside the app on boot (env-gated).
if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "[info] Database migrations enabled; starting migration runner"
  npx tsx scripts/migrate.ts
else
  echo "[info] Database migrations skipped (RUN_MIGRATIONS=false)"
fi
echo "[info] Starting application process"
exec "$@"
