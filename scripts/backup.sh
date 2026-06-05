#!/bin/sh
set -eu

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
cd "$ROOT_DIR"

. ./scripts/common.sh

require_docker
ensure_env_file
ensure_persistence_dirs

COMPOSE_CMD="$(find_compose_cmd)"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
BACKUP_FILE="backups/blog_${TIMESTAMP}.sql.gz"

echo "Creating database backup: ${BACKUP_FILE}"
$COMPOSE_CMD exec -T postgres sh -c 'pg_dump -U blog_user -d blog --clean --if-exists | gzip -c' > "$BACKUP_FILE"
echo "Backup created: ${BACKUP_FILE}"

KEEP_DAYS="${BACKUP_KEEP_DAYS:-14}"
if [ "$KEEP_DAYS" -gt 0 ]; then
  find backups -name 'blog_*.sql.gz' -type f -mtime +"$KEEP_DAYS" -print -delete
fi
