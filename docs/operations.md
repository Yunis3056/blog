# Operations

## Health checks

```bash
docker compose ps
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f nginx
```

Expected:

- `blog_postgres`: healthy
- `blog_backend`: healthy
- `blog_frontend`: running
- `blog_nginx`: running

## Endpoint checks

```bash
curl -fsS http://localhost >/dev/null
curl -fsS http://localhost/api/docs >/dev/null
curl -fsS http://localhost/rss.xml >/dev/null
curl -fsS http://localhost/sitemap.xml >/dev/null
```

## Recovery checklist

1. Run `docker compose ps`.
2. Inspect failing service logs with `docker compose logs --tail=200 <service>`.
3. Restart only the failing service with `docker compose restart <service>`.
4. If database data is damaged, restore the latest SQL backup.
5. Do not run `docker compose down -v` unless intentionally deleting all database data.

## Log retention

Docker JSON logs are capped in `docker-compose.yml`. Backend app logs are written to `backend/logs`; Nginx logs are written to `nginx/logs`.
