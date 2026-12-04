# What runs today, and the bill

Checked 2026-12-04 from the AWS console (pasted in chat).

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

Services on the November bill (amounts hidden by credits; the inventory
script prints them):

| Service | Known reason |
|---|---|
| Elastic Compute Cloud | `shared-web-1`, `caredeck-prod`, their disks |
| Relational Database Service | `shared-db-1` |
| Virtual Private Cloud | Public IPv4 addresses (2 Elastic IPs, $3.60 each) |
| Simple Storage Service | Buckets below |
| Data Transfer | Visitors' traffic (first 100 GB free) |
| Key Management Service | Probably encryption keys for disks and the database |
| Secrets Manager | Probably the RDS admin password |
| **CloudFront** | Unknown |
| **Glue** | Unknown |
| **Simple Queue Service** | Unknown |
| **Simple Notification Service** | Unknown |

## Resources

| Resource | Type | Made | Fate |
|---|---|---|---|
| `shared-web-1` | EC2 `t3.small`, Ubuntu 26.04, Elastic IP `52.66.16.188` | 25 Oct 2026 | Delete after the move |
| `caredeck-prod` | EC2 `t4g.small`, Elastic IP `15.206.77.80` | 20 Aug 2026 | Delete after the move |
| `shared-db-1` | RDS PostgreSQL 18, `db.t4g.micro`, 20 GB | 25 Oct 2026 | Delete after final dumps |
| `joshua-portfolio-prod` | S3, peyyala.com uploads (old app) | Oct 2026 | Keep while empty-ish; delete if unused |
| `joshua-portfolio-dev` | S3, laptop uploads (old app) | Oct 2026 | Same |
| `joshua-peyyala-db-backups` | S3, nightly dumps, 30-day expiry, versioned | Oct 2026 | **Keep**: the new server's backups go here |
| IAM users `joshua-portfolio-*-app`, `shared-backup` | Access keys for the buckets | Oct 2026 | Keep `shared-backup`; review the others |
| Budget "My Monthly Cost Budget" | $25, email alerts | | Lower to $20 after the move |

Laptop AWS CLI: its key is dead (`InvalidClientTokenId`). Use CloudShell in
the console instead.

## Still unknown

Answered by running [`scripts/aws/inventory.sh`](../../scripts/aws/inventory.sh)
in CloudShell (read-only, about 2 minutes; the cost lookup costs $0.01):

- Real cost per service for November.
- What the CloudFront, Glue, SQS and SNS charges are, and whether anything uses them.
- Leftover disks, snapshots, unattached IPs in any region.
- How CareDeck runs on `caredeck-prod` (Docker? its database on the same machine?) and where its and Lineage's code is.

Record the answers here and in the log.
