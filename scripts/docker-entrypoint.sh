#!/bin/sh
set -e
# Migrations run before the app starts; bootstrap + seed run inside the app on boot (env-gated).
if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "→ Running database migrations"
  npx tsx scripts/migrate.ts
fi
exec "$@"
