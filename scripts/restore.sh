#!/bin/sh
set -eu

if [ "$#" -ne 1 ]; then
  echo "Usage: scripts/restore.sh backups/blog_YYYYMMDD_HHMMSS.sql.gz" >&2
  exit 1
fi

ROOT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
cd "$ROOT_DIR"

. ./scripts/common.sh

require_docker
ensure_env_file

COMPOSE_CMD="$(find_compose_cmd)"
BACKUP_FILE="$1"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Backup file not found: $BACKUP_FILE" >&2
  exit 1
fi

echo "Restoring database from: $BACKUP_FILE"
echo "This will overwrite current database objects."

case "$BACKUP_FILE" in
  *.gz)
    $COMPOSE_CMD exec -T postgres sh -c 'gzip -dc | psql -U blog_user -d blog' < "$BACKUP_FILE"
    ;;
  *)
    $COMPOSE_CMD exec -T postgres psql -U blog_user -d blog < "$BACKUP_FILE"
    ;;
esac

echo "Restore finished."
