# Hosting all projects on one server (December 2026)

The plan for where **all** projects run (peyyala.com, CareDeck, Xpensefy,
Bytenote, Onefold, Lineage and every future one), what it costs, and how it
is kept cheap and tidy. Written 2026-12-04.

It replaces the server part of [deployment_october_2026](../deployment_october_2026/README.md)
(two shared servers plus a separate one for CareDeck). The October scripts
and ideas carry over; what changes is the number of servers.

## Why

| | Before (November bill) | After |
|---|---|---|
| Servers | 3: `shared-web-1` (EC2), `caredeck-prod` (EC2), `shared-db-1` (RDS) | **1 Lightsail server** |
| Cost before tax | $46.54 | ≈ $14–15 |
| Cost with 18% GST | ≈ ₹4,700 | **≈ ₹1,400–1,500** |
| Commercial use | yes | yes |

The account's Free plan ends on **3 January 2027** ($64.69 credits left on
2026-12-04). The move happens in December while credits pay for it, and the
account is upgraded to the paid plan before that date. Details:
[01-current-setup-and-bill.md](01-current-setup-and-bill.md).

## The picture

```
                  Cloudflare (DNS + free proxy/cache, all domains)
                                    │
                                    ▼
┌──────────── Lightsail "shared-1" (Mumbai, Ubuntu LTS, 2 GB to start) ───────────┐
│  Caddy      HTTPS for every domain → each project's port                        │
│  PM2        one app per project, restarted if it crashes                        │
│  PostgreSQL one database + login per project, reachable only from this server   │
│  /srv/<project>/prod   code, .env, releases, logs (own Linux user per project)   │
└───────┬───────────────────────────────┬──────────────────────────────────────────┘
        │ nightly                        │ as needed
        ▼                                ▼
  S3 backups bucket               S3 file buckets (per project) · SES email
  Lightsail daily snapshots
```

## Decisions

| # | Decision | Choice | Why |
|---|---|---|---|
| 1 | Where | AWS Lightsail, Mumbai (`ap-south-1`) | Cheapest AWS server with IP, disk and traffic included; billed in rupees by AWS India; commercial use allowed |
| 2 | How many servers | **One** for apps and databases | ≈ ₹1,200 instead of ≈ ₹4,700. Split a project out only when it earns money ([03-projects.md](03-projects.md#when-a-project-moves-out)) |
| 3 | Size | 2 GB ($12) to start; 4 GB ($24), then 8 GB ($44) as projects are added | Memory decides how many apps fit ([02-server.md](02-server.md#memory-budget)) |
| 4 | Database | PostgreSQL 18 on the server, one database + login per project | Same separation as RDS, without its separate bill |
| 5 | Backups | Lightsail daily snapshots (whole server) **and** nightly per-project database dumps to S3 | Two independent copies; restore tested ([05-backups-and-restore.md](05-backups-and-restore.md)) |
| 6 | Builds | On the server, one at a time, with swap | Pages that read the database at build time need the server's database. Moving a project's build to GitHub Actions is allowed when it doesn't |
| 7 | DNS and cache | Cloudflare (free) | No Route 53 or CloudFront charges |
| 8 | Secrets | `.env` per project on the server, set with `env-set.sh` | No Secrets Manager charges |
| 9 | Naming | One id per project used everywhere ([03-projects.md](03-projects.md#names)) | Easy to find and to clean up |
| 10 | Costs | Budget alert, anomaly alerts, a project tag on everything, a monthly check ([09-costs-and-cleanup.md](09-costs-and-cleanup.md)) | Nothing runs or bills unnoticed |
| 11 | Work log | Every session adds to `logs/YYYY-MM-DD.md` | A record of what was done, when and how |

## Files

| File | What it covers |
|---|---|
| [01-current-setup-and-bill.md](01-current-setup-and-bill.md) | What runs today, the bill, what's still unknown |
| [02-server.md](02-server.md) | The Lightsail server: size, firewall, setup, memory |
| [03-projects.md](03-projects.md) | The project list (ports, databases, buckets), adding and removing a project |
| [04-databases.md](04-databases.md) | PostgreSQL on the server |
| [05-backups-and-restore.md](05-backups-and-restore.md) | Snapshots, database dumps, restore drills |
| [06-files-and-email.md](06-files-and-email.md) | S3 buckets, IAM users, SES |
| [07-deploys.md](07-deploys.md) | GitHub Actions → server, rollback, one build at a time |
| [08-logs-and-monitoring.md](08-logs-and-monitoring.md) | App, web, database and system logs; uptime, disk and memory alerts |
| [09-costs-and-cleanup.md](09-costs-and-cleanup.md) | Cost alerts, tags, monthly routine, cleanup rules |
| [10-the-move.md](10-the-move.md) | Week by week: new server, move projects, delete the old ones, upgrade |
| [11-cleanup.md](11-cleanup.md) | Everything to delete, in AWS and outside it, and how to prove nothing is left |
| [logs/](logs/) | Work log, one file per day |
| [`scripts/aws/inventory.sh`](../../scripts/aws/inventory.sh) | Read-only list of everything in the account that can cost money, for CloudShell |

## Work log

Each session adds to `logs/YYYY-MM-DD.md` (newest at the bottom) with
**Done**, **Decided**, **Ran** (commands on the server, in AWS, in DNS:
setting names only, never secret values), **Problems** and **Next**. The
checklist below says *what* is done; the log says *how* and *when*.

## Checklist

### Phase 1: know what's there (by 7 Dec)
- [ ] Run `scripts/aws/inventory.sh` in CloudShell; record the result in 01
- [ ] Find out what CloudFront, Glue, SQS, SNS, KMS and Secrets Manager are used for
- [ ] Find CareDeck's and Lineage's code and how they run on `caredeck-prod`
- [ ] Check the paid plan accepts your payment method (AWS India, INR)

### Phase 2: the new server (week of 7 Dec)
- [ ] Lightsail 2 GB, static IP, firewall, SSH key ([02](02-server.md))
- [ ] Automatic daily snapshots on
- [ ] Setup scripts adapted and run: system, Node/PM2, PostgreSQL 18, Caddy ([02](02-server.md#setup-scripts))
- [ ] Log limits and rotation in place ([08](08-logs-and-monitoring.md))
- [ ] Nightly database dumps to S3, then one restore tested ([05](05-backups-and-restore.md))
- [ ] Uptime, disk and memory alerts ([08](08-logs-and-monitoring.md#alerts))

### Phase 3: move the projects (week of 14 Dec)
- [ ] peyyala.com (the new site) ([10](10-the-move.md#peyyalacom))
- [ ] CareDeck ([10](10-the-move.md#caredeck))
- [ ] Others that should be online now (Xpensefy, Bytenote, Onefold, Lineage): decide per project
- [ ] Every project's DNS points at the new IP; old servers get no traffic for 3 days

### Phase 4: clean up (week of 21 Dec), full list in [11](11-cleanup.md)
- [ ] Final copies of every database and server file (S3 + laptop)
- [ ] AWS: old servers, Elastic IPs, RDS (no kept backups), disks, snapshots, AMIs, secrets, keys, unused services, log groups, IAM keys
- [ ] Outside AWS: Cloudflare records, Brevo, GitHub secrets and deploy keys, healthchecks.io, laptop leftovers
- [ ] Inventory again, every region: only the "Keep" list remains

### Phase 5: costs under control (by 31 Dec)
- [ ] Upgrade the account to the paid plan **before 3 January**
- [ ] Budget lowered to $20 with alerts; Cost Anomaly Detection on ([09](09-costs-and-cleanup.md))
- [ ] `project` tags on every resource; cost allocation tag turned on
- [ ] First monthly check done (early January bill)
- [ ] Early February: the January bill shows only Lightsail, S3 and SES
