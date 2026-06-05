#!/bin/sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
cd "$ROOT_DIR"

. ./scripts/common.sh

require_docker
ensure_env_file
ensure_persistence_dirs

COMPOSE_CMD="$(find_compose_cmd)"

echo "Building and starting blog services..."
$COMPOSE_CMD up -d --build

echo "Waiting for containers..."
sleep 5
$COMPOSE_CMD ps

echo ""
echo "Deployment finished."
echo "Site: http://localhost"
echo "API docs: http://localhost/api/docs"
echo "Logs: $COMPOSE_CMD logs -f"
