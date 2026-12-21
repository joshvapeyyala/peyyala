# Cleanup: leave nothing behind

Setting up `shared-1` is half the job. The other half is making sure nothing
from the old setup keeps running, billing, or pointing at addresses that no
longer exist. This is the full list; [10-the-move.md](10-the-move.md#week-3-by-27-dec-clean-up)
says when it happens.

**Done means:** the inventory shows only what's in the "Keep" list below,
in every region, **and** the January bill shows only Lightsail, S3 and SES.

## Before deleting anything

- [ ] Every project runs on `shared-1`; the old servers have had no traffic
      for 3 days (their Caddy logs).
- [ ] Final dump of every database on `shared-db-1` and `caredeck-prod`, in S3
      **and** on the laptop (`C:/Users/J/source/backups/`). File names in the log.
- [ ] Copy anything on the old servers that isn't in git or the database:
      `.env` files (for reference), uploads on disk, CareDeck/Lineage files.
- [ ] Run `scripts/aws/inventory.sh` in CloudShell; paste it into the log.
      That is the list to work through.

## AWS: delete

| # | What | How, and the trap to avoid |
|---|---|---|
| 1 | EC2 `caredeck-prod` | Turn off termination protection if on, then terminate. Check its disk went too ("Delete on termination") |
| 2 | Elastic IP `15.206.77.80` | **Release** (not just disassociate): an unattached one still bills |
| 3 | EC2 `shared-web-1` | Same as 1 |
| 4 | Elastic IP `52.66.16.188` | Same as 2 |
| 5 | RDS `shared-db-1` | Turn off deletion protection. On delete: **no** final snapshot, **untick "Retain automated backups"** (kept backups bill) |
| 6 | Leftover EC2 disks, EC2 snapshots, AMIs (images) | An AMI keeps its snapshots alive: deregister the AMI first, then delete the snapshot |
| 7 | Manual RDS snapshots, kept RDS backups | Delete all |
| 8 | Secrets Manager secrets | The RDS one goes with the database; delete any other (≈ $0.40 each a month) |
| 9 | KMS keys you created | Schedule deletion (7 days). AWS-managed keys (`aws/...`) are free; leave them |
| 10 | CloudFront, Glue, SQS, SNS | Whatever Week 1 found: delete distributions (disable first, then delete), Glue jobs/crawlers/dev endpoints, queues, topics |
| 11 | CloudWatch | Log groups of the old servers and RDS (storage bills); alarms on deleted resources |
| 12 | Anything else the inventory lists | Lambda, ECR, ECS, Route 53 zones, load balancers, NAT gateways, VPC endpoints, AWS Backup vaults, CloudFormation stacks, Beanstalk, Amplify, Lightsail extras |
| 13 | Security groups, key pair `shared-web-key` in EC2 | Free, but delete the groups for tidiness. Keep the key **file**: Lightsail uses it |
| 14 | IAM | Delete the laptop's dead CLI key (and its user if unused), keys of retired projects, `joshua-portfolio-*` users if those buckets go. Keep `joshva-admin`, `shared-backup` |
| 15 | S3 | Buckets of removed projects (empty, then delete); incomplete uploads lifecycle rule on what stays |

## AWS: keep

| What | Why |
|---|---|
| Lightsail `shared-1`, its static IP, its automatic snapshots | The new home |
| `joshua-peyyala-db-backups` | Nightly dumps |
| Project buckets in use, with their IAM users | Uploads |
| SES identities (once moved) | Email |
| IAM `joshva-admin`, `shared-backup` | Admin, backups |
| Budget, Cost Anomaly Detection | Free alerts |

## Outside AWS

| # | Where | What |
|---|---|---|
| 1 | Cloudflare DNS | No record still points at `52.66.16.188` or `15.206.77.80`. Remove Brevo's records once SES sends |
| 2 | Brevo | When SES sends for peyyala.com: delete API keys, the authorised IPs, then the account |
| 3 | GitHub, each repo | `DEPLOY_HOST`, `DEPLOY_KNOWN_HOSTS`, `DEPLOY_SSH_KEY` point at `shared-1`; old deploy keys removed; branch `ci-fail-test` deleted |
| 4 | healthchecks.io | One check per backup job on `shared-1`; delete checks of the old servers |
| 5 | Uptime monitor | Watches the sites, not old IPs |
| 6 | Laptop | Remove old hosts from `~/.ssh/known_hosts`; delete `~/.ssh/github-secrets-peyyala.txt`; remove the dead AWS CLI profile; delete Docker volume `peyyala_pgdata` |
| 7 | Repo docs | `docs/deployment_october_2026/README.md` says it is replaced by this folder; remove scripts and settings that only made sense for RDS (CA bundle, master user) |

## Proof it worked

1. Inventory again: only the "Keep" list, in every region. Paste it into the log.
2. Cost Explorer, daily view, a week after: EC2, RDS, VPC, KMS, Secrets
   Manager, CloudFront, Glue, SQS and SNS all at $0.00.
3. Early February: the whole January bill shows only Lightsail, S3 and SES
   (and tax). Anything else gets found and removed that day.
