#!/bin/sh
set -eu

DB_PATH="${DB_PATH:-/data/ekart.db}"
SEED_COUNT="${SEED_COUNT:-150}"

if [ ! -f "$DB_PATH" ]; then
  echo "Database not found at $DB_PATH. Initializing and seeding..."
  /app/seed -db "$DB_PATH" -count "$SEED_COUNT"
fi

exec /app/server
