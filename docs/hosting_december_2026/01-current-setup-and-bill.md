# What runs today, and the bill

Checked 2026-12-04 from the AWS console (pasted in chat), then on 2026-12-22 by
running [`scripts/aws/inventory.sh`](../../scripts/aws/inventory.sh) in CloudShell.

## Account

| | |
|---|---|
| Plan | **Free plan**: usage paid from credits |
| Credits left | **$64.69** |
| Free plan ends | **3 January 2027**, or earlier if credits run out. Then AWS closes access unless the account is upgraded to the paid plan |
| Billed by | Amazon Web Services India Private Limited (INR) |
| Admin user | `joshva-admin` (with MFA) |

## The bill

| Month | Cost before credits | Notes |
|---|---|---|
| October 2026 | ≈ $15 | `caredeck-prod` plus a week of the new servers (made 25 Oct); split not known yet |
| November 2026 | **$46.54** | All in Mumbai; up 207% on October |
| December 2026 | $47.83 forecast | Credits cover it; about $17 left on 3 January |

November by service, from the inventory (before credits). Every other service
was under half a cent:

| Service | Cost | What it is |
|---|---|---|
| Relational Database Service | $17.74 | `shared-db-1` |
| Elastic Compute Cloud – Compute | $16.13 | `shared-web-1` and `caredeck-prod` |
| Virtual Private Cloud | $7.20 | The 2 Elastic IPs, $3.60 each |
| EC2 – Other | $5.47 | Their two 30 GB disks |
| **Total** | **$46.54** | |

CloudFront, Glue, SQS, SNS, KMS, Secrets Manager, S3 and data transfer cost
nothing that counts. The inventory found **no** Glue jobs, crawlers or
databases, SQS queues, SNS topics, secrets or customer KMS keys in any region,
so there is nothing of theirs to delete. Their November lines were leftovers
or free-tier use.

## Resources

Every region was checked on 2026-12-22. Outside Mumbai there is nothing. In
Mumbai there are no snapshots, AMIs, unattached IPs or spare disks. "Proposed"
fates are still to be decided.

| Resource | Type | Made | Fate |
|---|---|---|---|
| `shared-web-1` | EC2 `t3.small`, Ubuntu 26.04, Elastic IP `52.66.16.188`, 30 GB disk | 25 Oct 2026 | Delete after the move |
| `caredeck-prod` | EC2 `t4g.small`, Ubuntu 24.04 arm64, Elastic IP `15.206.77.80`, 30 GB disk, key `caredeck-prod-key` | 20 Aug 2026 | Delete after the move |
| `shared-db-1` | RDS PostgreSQL 18, `db.t4g.micro`, 20 GB | 25 Oct 2026 | Delete after final dumps |
| CloudFront `E2WVL4A2WS9MLT` | "Lineage file storage CDN", in front of `lineage-uploads-dev` | | Proposed: goes with Lineage (TD-31) |
| CloudFront `E5DE9MX32X6NV` | No comment, in front of `lineage-uploads` | | Proposed: goes with Lineage (TD-31) |
| `joshua-peyyala-db-backups` | S3, nightly dumps, 30-day expiry, versioned. 30 objects, 1.1 MB | Oct 2026 | **Keep**: the new server's backups go here |
| `joshua-portfolio-prod` | S3, 1 object, 0.4 MB | Oct 2026 | Proposed: keep for now. peyyala.com's key used it on 21 Dec, so check what reads it |
| `joshua-portfolio-dev` | S3, empty | Oct 2026 | Proposed: delete |
| `caredeck-prod` | S3, CareDeck uploads. 130 objects, 5.6 MB | Aug 2026 | Keep: CareDeck uses it (TD-32) |
| `clinic-os-dev` | S3, CareDeck's dev uploads (clinic_os is CareDeck's code name). 26 objects, 8.2 MB | Jul 2026 | Proposed: keep while CareDeck is worked on |
| `lineage-uploads` | S3, 22 objects, 0.5 MB | Oct 2026 | Proposed: goes with Lineage (TD-31) |
| `lineage-uploads-dev` | S3, 9 objects, 4.7 MB | Jul 2026 | Same |
| `bytenote-prod-uploads`, `bytenote-dev-uploads` | S3, empty | Oct 2026 | Proposed: delete (Bytenote is offline) |
| Budget "My Monthly Cost Budget" | $25, email alerts | | Lower to $20 after the move |

All buckets are in Mumbai, about 20 MB together.

IAM access keys (one per user):

| User | Last used | Fate |
|---|---|---|
| `shared-backup` | 2026-12-20 | **Keep**: the nightly dumps |
| `joshua-portfolio-prod-app` | 2026-12-21 | Keep: peyyala.com uses it now |
| `caredeck-app` | 2026-12-20 | Keep: CareDeck uses it |
| `joshua-portfolio-dev-app` | 2026-10-24 | Proposed: delete with its bucket |
| `bytenote-dev-s3` | 2026-10-15 | Proposed: delete |
| `bytenote-prod-s3` | never | Proposed: delete |
| `clinic-os-dev` | 2026-10-19 | Proposed: keep with its bucket (CareDeck dev) |
| `lineage-app`, `lineage-app-prod` | 2026-10-02, 2026-10-04 | Proposed: goes with Lineage (TD-31) |

Laptop AWS CLI: its key is dead (`InvalidClientTokenId`). Use CloudShell in
the console instead.

## How CareDeck runs on `caredeck-prod`

Checked on 2026-12-22 with [`scripts/aws/server-look.sh`](../../scripts/aws/server-look.sh), over EC2
Instance Connect. A temporary SSH rule for `13.233.177.0/29` was added for this and removed straight after.

- **All in Docker Compose**: `/home/ubuntu/caredeck/docker-compose.prod.yml`, 3 containers:
  - `app`: image `ghcr.io/joshvapeyyala/clinic_os-app:latest` (port 3000 inside)
  - `db`: `postgres:16`, data in volume `caredeck_db_data` (69 MB in all volumes)
  - `caddy`: `caddy:2-alpine`, the only thing on ports 80 and 443; its certificates are in volume `caredeck_caddy_data`
- **Code**: `github.com/joshvapeyyala/clinic_os`, last commit on the server `a3a806f` (2026-11-12).
  **clinic_os is CareDeck's code name**, so the `clinic-os-dev` bucket and IAM user are CareDeck's dev ones, not leftovers.
- **Settings**: `/home/ubuntu/caredeck/.env.production` (not in git: copy it before the server goes).
- **Cron (ubuntu)**: `scripts/backup_db.sh` every night at 20:30 UTC (02:00 IST); `scripts/auto_deploy.sh` every 5 minutes.
- **Uploads**: none on the server; they're in the `caredeck-prod` bucket.
- **Lineage is not on this server.** Nothing of it runs anywhere now; only its buckets, CloudFront and keys are left.
- **The machine**: Ubuntu 24.04 arm64, 1.8 GB memory (about half used), 29 GB disk at 60%. Docker images and build cache
  take about 12 GB, 10 GB of it unused. Up 116 days, 63 updates waiting, a restart pending.
- **Way in**: SSH only from `157.35.103.123/32`, an old address. The SSM agent is installed but not registered, so
  Session Manager doesn't work.

## Still unknown

- Where Lineage's code is (it isn't on any server).
- What reads the one file in `joshua-portfolio-prod`.

Re-run [`scripts/aws/inventory.sh`](../../scripts/aws/inventory.sh) in CloudShell after the cleanup
(TD-36). It is read-only, takes about 15 minutes (it took 15 on 2026-12-22), and the cost lookup costs $0.01.
