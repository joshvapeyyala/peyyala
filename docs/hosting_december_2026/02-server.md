# The server

One Lightsail server for every project. Name: **`shared-1`**.

## Choice

| Setting | Value | Notes |
|---|---|---|
| Region / zone | Mumbai, `ap-south-1a` (any zone) | Same region as the S3 buckets |
| Image | Ubuntu, newest LTS Lightsail offers | The October scripts were written for 26.04; check them on whatever version it is |
| Plan | **2 GB** (2 vCPU, 60 GB disk), $12 a month | Check the current price, disk and monthly traffic allowance for Mumbai on the Lightsail pricing page before creating |
| Static IP | One, attached | Free while attached; **charged when not attached** |
| SSH key | Upload the existing `shared-web-key` (in `C:\Users\J\.ssh`) | Same key as today |
| Automatic snapshots | On, daily at 03:30 IST, last 7 kept | See [05](05-backups-and-restore.md) |
| Tag | `project = shared` | See [09](09-costs-and-cleanup.md#tags) |

## As built (2026-12-22, TD-22)

| | |
|---|---|
| Name | `shared-1`, Mumbai `ap-south-1a`, tag `project = shared` |
| Plan | `small_3_1`: 2 GB, 2 vCPU, 60 GB disk, 1.5 TB traffic a month, $12 a month |
| Image | **Ubuntu 24.04 LTS** (24.04.5): the newest Lightsail offers. The October scripts were written for 26.04, so TD-23 checks them on 24.04 |
| Static IP | `shared-1-ip`: **`16.4.91.45`** |
| SSH | `ssh -i ~/.ssh/shared-web-key.pem ubuntu@16.4.91.45`. The key pair in Lightsail is `shared-web-key` (public half imported) |
| Firewall | 22, 80, 443 open to anywhere (IPv4 and IPv6); nothing else |
| Snapshots | Automatic, 22:00 UTC (03:30 IST), the last 7 kept |
| Made | Before the account upgrade (TD-20): **upgrade by 2 January**, or the server closes with the account |

Lightsail plans are burstable: short busy spells (a build) are fine; a CPU
that stays busy for long slows down. One build at a time ([07](07-deploys.md)).

## Firewall (Lightsail networking tab)

| Port | Open to | Why |
|---|---|---|
| 22 (SSH) | Anywhere, key only (no passwords), fail2ban | You and GitHub Actions deploy. Lightsail can restrict to an IP list, but home IPs change |
| 80, 443 | Anywhere | Caddy (HTTPS, and the redirect from HTTP) |
| 5432 (PostgreSQL) | **Not open** | The database listens on the server only |
| Everything else | Closed | |

## Setup scripts

The October scripts in `scripts/server/` are reused. Changes:

| Script | Change |
|---|---|
| `c1-system-basics.sh` | As is: updates, automatic security updates, IST, 4 GB swap, fail2ban. Add the journald limit ([08](08-logs-and-monitoring.md)) |
| `c2-site-tools.sh` | As is: Node.js 22, pnpm via corepack, PM2, git |
| `c3-database-tools.sh` | Install the PostgreSQL 18 **server** too, not only the tools; drop the RDS certificate bundle. Settings in [04](04-databases.md#settings) |
| `c4-caddy.sh` | As is (already keeps one log per site, 20 MB × 10 files) |
| `c5-project-home.sh` | As is: user, `/srv/<project>/prod`, PM2 per user, log rotation |
| `c6-project-database.sh` | Creates the database and login **on this server** (as the `postgres` user) instead of on RDS; no master password to ask for; `DATABASE_URL` points at `localhost` |
| `c7-backups.sh` | As is, dumping from the local PostgreSQL ([05](05-backups-and-restore.md)) |
| `env-set.sh`, `f1-deploy-key.sh` | As is |
| new: `c8-alerts.sh` | Disk and memory checks that email you ([08](08-logs-and-monitoring.md#alerts)) |

Each script stays safe to run again. Each change is tested on the new server
before any project moves.

## Memory budget

What decides how many projects fit:

| Part | Uses |
|---|---|
| Ubuntu, Caddy, fail2ban, PM2 | ≈ 250 MB |
| PostgreSQL (settings in [04](04-databases.md#settings)) | ≈ 300–400 MB |
| Each Next.js app, idle to busy | ≈ 150–400 MB |
| A build (one at a time) | up to ≈ 1.5 GB for a few minutes; swap absorbs the peak |

| Plan | Price (before GST) | Apps that fit comfortably |
|---|---|---|
| 2 GB | $12 | 3–4 |
| 4 GB | $24 | 7–8 |
| 8 GB | $44 | 15–20 |

**Time to move up** when, for a week, memory in use stays above 80% or swap
is used outside builds ([08](08-logs-and-monitoring.md#alerts) warns).

## Moving to a bigger plan

About 30 minutes, at a quiet hour:

1. Take a manual snapshot.
2. Create a new server from it, on the bigger plan.
3. Move the static IP to the new server (the domains don't change).
4. Check every site; then delete the old server and the manual snapshot
   ([09](09-costs-and-cleanup.md): a forgotten snapshot keeps billing).
