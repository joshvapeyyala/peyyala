# Files and email

## Files (S3)

Only projects that store files (uploads, attachments) get buckets.

| Rule | Why |
|---|---|
| One bucket per project per place: `joshua-<id>-prod`, `joshua-<id>-dev` | A laptop key can't touch live files |
| One IAM user per bucket, allowed that bucket only, access key in the project's `.env` | A leaked key exposes one bucket |
| Private by default; public read only where the project serves images straight from S3 | |
| Encryption on (S3 default) | |
| Lifecycle rule: delete incomplete uploads after 7 days | They're invisible and still billed |
| Tag `project = <id>` | Cost per project ([09](09-costs-and-cleanup.md#tags)) |

Cost: about $0.025 per GB a month plus requests. Cents at this size.

## The backups bucket

`joshua-peyyala-db-backups`: shared by all projects, one folder per project,
versioned, copies deleted after 30 days, written by the add-only
`shared-backup` user. See [05](05-backups-and-restore.md).

## Email

| Need | Service | Cost |
|---|---|---|
| Apps sending mail (password resets, notifications, replies) | **SES**, one verified domain per project | ≈ $0.10 per 1,000 |
| Receiving mail into an app (peyyala admin Inbox) | SES receiving → S3 → the app ([backend plan](../plans/backend/05-email.md)) | cents |
| A plain mailbox for a domain | Cloudflare Email Routing → your Gmail | free |

SES starts in a **sandbox** (mail only to verified addresses). Request
production access once for the account; it covers every project.

Brevo (October's choice for peyyala.com) is retired once SES sends for
peyyala.com: its key, DNS records and account go.
