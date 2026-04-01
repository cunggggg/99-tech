#!/bin/sh
set -e

echo "⏳ Waiting for PostgreSQL to be ready..."
until nc -z "${DB_HOST:-postgres}" "${DB_PORT:-5432}"; do
  echo "   postgres is unavailable – sleeping 2s"
  sleep 2
done
echo "✅ PostgreSQL is ready!"

echo "🚀 Starting application..."
exec node dist/server.js
