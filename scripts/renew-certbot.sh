#!/bin/sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
cd "$ROOT_DIR"

. ./scripts/common.sh

require_docker
COMPOSE_CMD="$(find_compose_cmd)"

$COMPOSE_CMD run --rm certbot renew --webroot --webroot-path /var/www/certbot
$COMPOSE_CMD exec nginx nginx -s reload
