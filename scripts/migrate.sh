#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

cd "${ROOT_DIR}"
docker compose exec -T postgres psql -U dbms_user -d dbms_proj < migrations/001_init.sql

echo "Migration applied: migrations/001_init.sql"
