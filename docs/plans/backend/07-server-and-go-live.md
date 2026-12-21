# Backend: server and go-live

Part of the [backend plan](00-overview.md), Steps 9 and 10.

## `.env` settings

Read only through `shared/env.ts`. Set on the server with
`scripts/server/env-set.sh` ([phase-e-01](../../deployment_october_2026/phase-e-01-env.md));
never typed on a command line or pasted into a chat.

| Setting | New? | Notes |
|---|---|---|
| `DATABASE_URL` | was there | Check it still points at `peyyala_prod` with SSL |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | check | |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ADMIN_EMAIL` | was there | |
| `AWS_REGION` | new | `ap-south-1` |
| `SES_RECEIVE_REGION` | new | From Step 0 |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | replaces `S3_*` | The app's IAM user |
| `MAIL_BUCKET` | new | Received mail and attachments |
| `SNS_INBOUND_TOPIC_ARN`, `SNS_EVENTS_TOPIC_ARN` | new | Only these topics are accepted |
| `ALERT_EMAIL` | new | Your Gmail, for "New message" alerts |
| `GEOIP_DB_PATH` | new | The city file on the server |
| `SITE_TEMPLATE` | keep | Only the first value before a save |
| `BREVO_API_KEY`, `MAIL_FROM` | **remove** at the end | |

`.env.example` lists them all with no values.

## AWS permissions

The app's IAM user may only:
- `ses:SendRawEmail` from the `peyyala.com` identity;
- `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject` on the mail bucket;
- its existing rights on the prod bucket.

SES itself (not the app) gets permission to write into the mail bucket and
publish to the two SNS topics.

## Deploy script

`scripts/deploy.sh` lost its database steps in the rebuild. Put back the
version from commit `d389329` for that part:

```
fetch → install → [back up if migrations pending] → migrate → build → switch → health check
```

The health check (`/api/health`) also checks the database connection again.

## Go-live day (Step 10)

Do it on a day with time to watch it. In order:

1. Back up `peyyala_prod`; empty it ([01-database.md](01-database.md)).
2. Check every `.env` value is set (names only, no values shown).
3. Merge the branch to `main`. GitHub Actions runs the checks and deploys.
4. `pnpm db:seed` once on the server.
5. Open `https://peyyala.com`: every template (Clay, Clean, Volt), phone and desktop.
6. Sign in at `/admin`. Change availability; check the site shows it.
7. Send the contact form from a phone; it's in the Inbox; reply; the reply arrives.
8. Note the current MX record in the log, then switch it to SES. Wait for it to spread (check with `nslookup -type=mx peyyala.com`).
9. Email `hello@peyyala.com` from Gmail and from Outlook; both arrive; reply; check threading and that replies don't land in spam.
10. Retire Brevo ([05-email.md](05-email.md)).
11. Delete `scripts/no-migrations.mjs` if still there.
12. Write it all up in `logs/`.

## If something goes wrong

| Problem | Do |
|---|---|
| The site is broken after deploy | `deploy.sh rollback` (code only; the migrations follow the safe-change rule) |
| Mail isn't arriving after the MX switch | Put back the MX record noted in the log before the switch; senders retry for days, so little is lost. Then check the receipt rule and the SNS subscription |
| Mail arrives in S3 but not the Inbox | Fix, then `pnpm email:reprocess <key>` for each |
| Sign-in fails with `redirect_uri_mismatch` | Compare the URI with the Google client (phase-d-05) |
