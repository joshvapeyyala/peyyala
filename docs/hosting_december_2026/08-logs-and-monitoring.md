# Logs and monitoring

Two kinds of logs:
- **Work logs:** what we did, in [logs/](logs/) (see the [overview](00-overview.md#work-log)).
- **Server logs:** what the server and apps print. Below. All of them are
  capped, so they can never fill the disk.

## Server logs

| Log | Where | Kept | Set by |
|---|---|---|---|
| Each app (output and errors) | `pm2 logs <id>-prod`, files in `/home/<id>/.pm2/logs/` | 14 days, 50 MB per file, compressed | `c5-project-home.sh` (pm2-logrotate) |
| Each site's visits (Caddy) | `/var/log/caddy/<id>.log` | 10 files × 20 MB | `c4-caddy.sh` |
| PostgreSQL (errors, slow queries over 500 ms) | `/var/log/postgresql/` | 7 days | Ubuntu's logrotate, settings in [04](04-databases.md#settings) |
| System (`journalctl`) | journald | 200 MB in total | `c1-system-basics.sh` (add `SystemMaxUse=200M`) |
| Nightly backups | `journalctl -u backup-databases` | with the system log | `c7-backups.sh` |
| Deploys | GitHub Actions run page | GitHub keeps them | |
| Security updates | `/var/log/unattended-upgrades/` | Ubuntu's default | |

Apps log errors with a prefix naming the part (`[inbox]`, `[form]`,
`[auth]`) and never log secrets, passwords or full email bodies.

## Where to look

| Question | Command (on the server) |
|---|---|
| Why is a site down? | `sudo -iu <id> pm2 logs <id>-prod --lines 100` |
| Is everything running? | `sudo -iu <id> pm2 ls` for each, or `/api/health` |
| Memory and disk | `free -h`, `df -h /` |
| Which app uses the most memory? | `ps -eo user,rss,cmd --sort=-rss | head` |
| Did last night's backup work? | `journalctl -u backup-databases --since yesterday` |
| Slow database queries | `sudo tail -100 /var/log/postgresql/postgresql-18-main.log` |

## Alerts

All free. Each one emails you.

| Watch | Tool | Alert when |
|---|---|---|
| Each site is up | UptimeRobot (free plan), `https://<domain>/api/health` every 5 min | Down for 2 checks |
| Nightly backup ran | healthchecks.io (set up by `c7-backups.sh`) | A night fails or is missed |
| Disk | `c8-alerts.sh`: a check every 30 min | Over 70% used |
| Memory | `c8-alerts.sh` | Over 50 MB read back from swap in 30 min with no build running, or memory over 80% for a day |
| Server health | Lightsail metric alarm on status check failures (check its price first; skip if it charges) | Status check fails |
| Spending | AWS Budgets and Cost Anomaly Detection ([09](09-costs-and-cleanup.md)) | Over budget or unusual spend |

`c8-alerts.sh` installs `/usr/local/sbin/check-server`, run every 30 minutes
by `check-server.timer`. Each run pings one healthchecks.io check (period
30 min, grace 1 hour): a plain ping when all is well, `/fail` with the reason
when not. healthchecks.io emails on a failure and when the pings stop, so a
server that's down is caught too. The limits are in `/etc/server-alerts.conf`.
By hand: `sudo check-server`; history: `journalctl -u check-server`.

Why swap *read back* and not swap *used*: after a build, Linux leaves some
old pages in swap for days even though memory is fine again. Swap in use
would alert after every deploy; pages read back from swap mean the apps need
more memory than there is. A build counts as running when `deploy.sh` holds
`/var/lock/shared-build.lock`, or touched it in the last 35 minutes.
