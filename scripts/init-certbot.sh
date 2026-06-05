#!/bin/sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
cd "$ROOT_DIR"

. ./scripts/common.sh

load_env_file
ensure_persistence_dirs

DOMAIN="${DOMAIN:-}"
EMAIL="${EMAIL:-}"

if [ -z "$DOMAIN" ] || [ "$DOMAIN" = "yourdomain.com" ]; then
  echo "Set DOMAIN in .env before requesting a certificate." >&2
  exit 1
fi

if [ -z "$EMAIL" ] || [ "$EMAIL" = "your-email@example.com" ]; then
  echo "Set EMAIL in .env before requesting a certificate." >&2
  exit 1
fi

COMPOSE_CMD="$(find_compose_cmd)"

echo "Requesting Let's Encrypt certificate for ${DOMAIN}..."
$COMPOSE_CMD run --rm certbot certonly \
  --webroot \
  --webroot-path /var/www/certbot \
  --email "$EMAIL" \
  --agree-tos \
  --no-eff-email \
  -d "$DOMAIN"

echo "Certificate request finished."
echo "Copy nginx/conf.d/templates/blog.https.conf.example to nginx/conf.d/blog.conf, update server_name, then run:"
echo "  docker compose up -d --build"
