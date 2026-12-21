# Projects on the server

## Names

Each project has one short id (lower case, no spaces). Everything about it is
named from that id, so it's easy to find and to delete completely.

| Thing | Name |
|---|---|
| Linux user | `<id>` |
| Folder | `/srv/<id>/prod` (`releases/`, `current`, `.env`, `backups/`, `deploy.sh`) |
| PM2 app | `<id>-prod` |
| Database and its login | `<id>_prod` |
| S3 bucket (only if it stores files) | `joshua-<id>-prod`, and `joshua-<id>-dev` for the laptop |
| IAM user for that bucket | `joshua-<id>-prod-app` |
| Tag on every AWS resource | `project = <id>` |
| Caddy site file | `/etc/caddy/sites/<id>.caddy` |
| GitHub deploy key | `github-actions deploy <domain>` |

Exception: peyyala.com's buckets keep their October names
(`joshua-portfolio-prod`, `joshua-portfolio-dev`).

## The list

**This table is the one place ports are assigned.** Add a row before
setting up a project; never reuse a port while a project still has it.

| Id | Domain | Port | Database | Files bucket | Status |
|---|---|---|---|---|---|
| `peyyala` | peyyala.com | 3001 | `peyyala_prod` (from the backend plan) | `joshua-portfolio-prod` (only if the admin Inbox is built) | Move in December |
| `caredeck` | caredeck.in | 3002 | `caredeck_prod` | to check | Move in December (no users yet) |
| `xpensefy` | to decide | 3003 | `xpensefy_prod` | to check | Decide when |
| `bytenote` | to decide | 3004 | `bytenote_prod` | to check | Decide when |
| `onefold` | to decide | 3005 | `onefold_prod` | to check | Decide when |
| `lineage` | to decide | 3006 | `lineage_prod` | to check | Decide when |
| `peyyala` (admin portal) | admin.peyyala.com | 3007 | `peyyala_prod` (the same database) | | With peyyala.com (TD-29) |

## Adding a project

About an hour once the server is set up. Log each step.

1. Add its row above (id, domain, port).
2. Check memory has room ([02](02-server.md#memory-budget)); if not, move up a plan first.
3. In the project's repo: `scripts/deploy.sh` (copy peyyala's, change the
   top block), `ecosystem.config.cjs` (name, port), `.github/workflows/deploy.yml`,
   a `/api/health` route, `.env.example`.
4. On the server, in order: `c5-project-home.sh`, `c6-project-database.sh`,
   `env-set.sh` for its settings, `c4-caddy.sh` (after DNS points here),
   `f1-deploy-key.sh`.
5. Bucket and IAM user only if it stores files ([06](06-files-and-email.md)); tag them.
6. DNS at Cloudflare: `A` record to the server's static IP.
7. First deploy from GitHub Actions; check the site and `/api/health`.
8. Next night: check its database dump arrived in S3 ([05](05-backups-and-restore.md)).
9. Add it to uptime monitoring ([08](08-logs-and-monitoring.md#alerts)).

## Removing a project

Do all of it; half-removed projects keep costing money or disk.

1. Final database dump to S3 **and** the laptop; note where in the log.
2. `pm2 delete <id>-prod` (as the project user), `pm2 save`.
3. Remove its Caddy site file; reload Caddy.
4. Drop its database and login.
5. Delete `/srv/<id>` and the Linux user.
6. Empty and delete its buckets; delete its IAM user and keys.
7. Remove its DNS records (or point the domain elsewhere).
8. Remove it from uptime monitoring and from the GitHub repo's secrets.
9. Mark the row above as removed (keep the port unused).

## When a project moves out

Once a project earns money or gets heavy traffic, it can leave the shared
server, in steps:

1. **Its own managed database** (Lightsail managed database, ≈ $15 a month):
   dump, restore, change `DATABASE_URL`. About an hour.
2. **Its own server**, when its traffic slows the others down.

Until then it shares, and costs nothing extra.
