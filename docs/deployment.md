# Deployment Runbook

## One-command deploy

```bash
docker compose up -d --build
```

The default deployment serves HTTP on `http://localhost`. It does not delete volumes.

## Data persistence

- PostgreSQL: Docker named volume `postgres_data`
- Uploaded files: `backend/uploads`
- Backend logs: `backend/logs`
- Backups: `backups`
- Nginx logs: `nginx/logs`

## Backups

Create a compressed SQL backup:

```bash
scripts/backup.sh
```

Restore from a backup:

```bash
scripts/restore.sh backups/blog_YYYYMMDD_HHMMSS.sql.gz
```

Recommended cron example:

```cron
15 3 * * * cd /path/to/blog && scripts/backup.sh >> backend/logs/backup.log 2>&1
```

## HTTPS

1. Point the domain DNS record to the server.
2. Set `DOMAIN`, `EMAIL`, `SITE_URL`, and `NEXT_PUBLIC_SITE_URL` in `.env`.
3. Run `scripts/init-certbot.sh`.
4. Copy `nginx/conf.d/templates/blog.https.conf.example` to `nginx/conf.d/blog.conf`.
5. Replace `yourdomain.com` in `nginx/conf.d/blog.conf`.
6. Run `docker compose up -d --build`.
7. Schedule `scripts/renew-certbot.sh`.

Default HTTP remains the supported local deployment path.
