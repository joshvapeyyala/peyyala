# Backups and restore

Without RDS, backups are our job. Two independent copies:

| Copy | What | When | Kept | Where | Cost |
|---|---|---|---|---|---|
| **Snapshot** | The whole server (code, databases, settings) | Daily, 03:30 IST | Last 7 | Lightsail | ≈ $0.05 per GB stored a month; ≈ $1–2 |
| **Database dump** | Each project's database, separately | Nightly, 02:30 IST | 30 days | S3 `joshua-peyyala-db-backups/<id>/` | cents |

Plus, before every migration, the deploy script keeps a local dump of that
project's database (last 5) in `/srv/<id>/prod/backups/`.

Why both: a snapshot restores everything fast but only as a whole server; a
dump restores one project's data without touching the others, and lives
outside the server.

## Database dumps

`scripts/server/c7-backups.sh`, unchanged: every night it dumps the database
of each project that has a `/srv/<id>/prod/.env`, so a new project is backed
up automatically. The S3 key (`shared-backup`) may only add files: a hacked
server can't delete old backups. healthchecks.io emails if a night fails or
doesn't run.

## Restore drills

A backup that has never been restored isn't a backup.

| When | Drill |
|---|---|
| After setup, before moving projects | Restore one dump into a scratch database; count rows |
| After setup | Create a server from a snapshot; check it boots and a site answers; delete it **and** its IP |
| Every 3 months | One dump restore, picked at random; log the result |

## Restoring for real

| Situation | Do |
|---|---|
| One project's data is wrong (bad migration, deleted rows) | Restore its latest dump into a new database, check, swap names. The others aren't touched |
| The server is broken | Create a new server from the latest snapshot, move the static IP. Then restore last night's dumps if the snapshot is older |
| The snapshot is also lost | New server from the setup scripts, then each project: deploy, restore its dump from S3 |

Write each restore in the log: what, from which copy, how long it took.
