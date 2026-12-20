# Dream Car House — Project Context (Read First)

> Session handover notes for developers and AI assistants.
> Read this file at the start of every work session. Keep it updated when the setup changes.
> **No secrets here** (no IPs, passwords, keys or tokens).

Last verified: 2026-12-20

---

## 1. Live Site Status

| Item | Value |
|---|---|
| Live domain | https://dreamcarhouse.com (www also serves the same site) |
| Production branch | `main` |
| Live build matches | `main` @ `b1c6184` (EMI calculator result order `EMI → Interest → Amount`) — verified 2026-12-20 by comparing live HTML |
| Web server | nginx → Next.js SSR (ISR, `s-maxage=60`) |
| Django admin | `/admin/` (redirects to login) |
| Custom dashboard | `/workspace` |

Note: only the public frontend output was compared. Uncommitted changes on the VPS (if any) cannot be detected from outside.

---

## 2. Local Workspaces

| Location | Purpose |
|---|---|
| `D:\Antigravity Workspace\dream-car-house` | Owner's original local working copy (Windows, used with Antigravity). Same repo as GitHub. |
| GitHub `Tarik313/dream-car-house` | Source of truth for code. Push local work here before cloud sessions. |

Cloud (Claude Code) sessions cannot see the D: drive. Any work that exists only in the local folder must be committed and pushed first.

---

## 3. Architecture Summary

| Layer | Tech | Folder | Port |
|---|---|---|---|
| Backend API | Django 6 + DRF, Gunicorn | `backend/` | 8000 |
| Website | Next.js 16 (App Router, SSR) | `frontend/` | 3000 |
| Dashboard | Next.js 16 standalone | `dashboard/` | 3100 |
| Database | PostgreSQL 16 (prod), SQLite (local dev) | — | — |
| Cache / broker | Redis 7, Celery | — | — |
| Proxy | nginx (Cloudflare or Let's Encrypt SSL) | `nginx/` | 80/443 |

Docker containers: `dch_postgres`, `dch_redis`, `dch_backend`, `dch_frontend`, `dch_custom_dashboard`, `dch_nginx` (`dch_celery` currently commented out in `docker-compose.yml`).

Key backend apps: `apps/home`, `apps/inventory`, `apps/seo_config`, `apps/dashboard_api`.

Full details: `DEPLOYMENT_FACTS.md`. Mandatory coding rules: `AGENTS.md`. Client-facing change log: `CLIENT_WORK_LOG.md`.

---

## 4. Deployment (VPS)

- Deploy method: Docker Compose.
- Expected repo path on VPS: `/home/deploy/dream-car-house` (from cron examples in `scripts/`; confirm on server).
- Safe update command (on VPS):
  ```bash
  sudo bash scripts/update.sh          # HTTP / default
  sudo bash scripts/update.sh --ssl    # Cloudflare SSL override
  ```
- First-time deploy: `./deploy.sh` (needs `.env.production`, see `.env.production.example`).
- Backups: `scripts/backup.sh`, restore: `scripts/restore_full_site.sh`, `scripts/restore_media.sh`.
- SSL: `scripts/setup_letsencrypt.sh`, `scripts/renew_letsencrypt.sh`.

### Legacy (do not use for current deploys)
- `Command_after_VPS_Deployment.txt` — old BegAutos pm2/systemd steps (`/data/begautos/...`).
- `begautos_legacy_api/`, `begautos_legacy_app/`, `nginx/begautos.conf` — old BegAutos code.
- `dream_car_house/` — early static HTML prototype.

### VPS access from cloud sessions
- Cloud sessions have no SSH access and no server credentials.
- Recommended: GitHub Actions deploy workflow (SSH key stored in GitHub Secrets) that runs `scripts/update.sh` after merge to `main`. Not yet implemented.
- Alternative: owner runs commands provided by the assistant, or uses a Claude Code session on their own computer (Remote Control).

---

## 5. Working Rules (summary)

1. Follow `AGENTS.md`: Backend → Dashboard → Frontend, SSR only, no static mock data, dynamic SEO.
2. Work on a feature branch, open a PR to `main`; deploy only after merge.
3. Log every client-visible change in `CLIENT_WORK_LOG.md`.
4. Never commit `.env.production` or any secret.
