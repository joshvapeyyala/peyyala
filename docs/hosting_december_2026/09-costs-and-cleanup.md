# Costs and cleanup

The goal: the bill is what we expect, every month, and nothing runs that
nobody uses.

## Expected monthly cost

| Item | Before tax |
|---|---|
| Lightsail 2 GB server (IP, disk, traffic included) | $12 |
| Lightsail automatic snapshots | ≈ $1–2 |
| S3 (backups, files) | < $1 |
| SES | < $0.50 |
| **Total** | **≈ $14–15** (≈ ₹1,400–1,500 with 18% GST) |

After a move up: 4 GB ≈ $26–27, 8 GB ≈ $46–47.

Outside AWS: domains at Cloudflare, ≈ ₹800–1,000 a year per `.com`.

## Guards (set once)

| Guard | Setting | Cost |
|---|---|---|
| **Budget** | "My Monthly Cost Budget" lowered to **$20**; email at 80% actual, 100% actual, 100% forecast | free |
| **Cost Anomaly Detection** | A monitor on all services; email when a day's spend is unusual | free |
| **Free plan credits** | Before 3 Jan 2027: upgrade to the paid plan; credits left stay | |
| **MFA** | On for root and `joshva-admin` (already) | free |

## Tags

Every AWS resource gets `project = <id>` (or `shared` for the server and the
backups bucket). In Billing → **Cost allocation tags**, turn on `project`;
from then on Cost Explorer can show cost per project.

## Never leave these behind

Each keeps billing with nothing using it:

| Leftover | Why it costs |
|---|---|
| A static IP or Elastic IP not attached to a server | Charged per hour while unattached |
| A **stopped** server | Lightsail bills stopped servers the same as running ones; EC2 still bills the disk |
| Manual snapshots (Lightsail, EC2, RDS) | Storage, forever |
| Disks (EC2 volumes) left after a server is deleted | Storage |
| A test server made from a snapshot | The whole plan price |
| S3 buckets of removed projects, incomplete uploads | Storage |
| Secrets Manager secrets, KMS customer keys | ≈ $0.40 and $1 a month each |
| Unused services (CloudFront, Glue, SQS, SNS) | Whatever they process |

When something is made "just to test", write in the log when it gets deleted,
and delete it the same day.

## Monthly check

First working day of the month, 15 minutes. Log the result.

1. **Bill:** last month's total vs the expected cost above. Any service you
   don't recognise? Find it before closing the page.
2. **Inventory:** run `scripts/aws/inventory.sh` in CloudShell. Only the
   server, its static IP, the buckets and the snapshots should appear.
3. **Server:** memory and disk (`free -h`, `df -h /`); database sizes
   ([04](04-databases.md#size)); time to move up a plan?
4. **Backups:** healthchecks.io shows every night green; the latest dump per
   project is in S3.
5. **Projects:** anything online that nobody uses? Remove it
   ([03](03-projects.md#removing-a-project)).
6. **Domains:** any renewal in the next 2 months? Still wanted?
7. Every 3 months: the restore drill ([05](05-backups-and-restore.md#restore-drills)).

## Cleanup after the move

Listed in [10-the-move.md](10-the-move.md#week-3-clean-up).
