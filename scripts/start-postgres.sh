#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

cd "${ROOT_DIR}"
docker compose up -d postgres

echo "Postgres is starting on localhost:5432"
echo "User: dbms_user | DB: dbms_proj | Password: dbms_pass"
