# Backend: email

Part of the [backend plan](00-overview.md), Steps 0, 6 and 7.

How email works (flow, AWS setup, parsing, threading, sending rules) is in
[admin/01-inbox-email.md](../admin/01-inbox-email.md). This file adds the
code, the routes and the switch-over from Brevo.

## Code

| File | Does |
|---|---|
| `shared/server/email/ses.ts` | SES client; `sendEmail()` with threading headers and attachments |
| `shared/server/email/inbound.ts` | Reads a raw email from S3, parses (`mailparser`), threads, saves |
| `shared/server/email/sns.ts` | Checks an SNS message's signature and that its topic is ours |
| `shared/server/email/alerts.ts` | "New message from X" to your Gmail |
| `shared/server/storage.ts` | S3 reads and short signed download links |
| `app/api/email/inbound/route.ts` | SNS: new mail arrived |
| `app/api/email/events/route.ts` | SNS: Delivered, Bounce, Complaint |
| `app/api/files/[id]/route.ts` | Admin only: redirect to a signed attachment link |
| `scripts/email-reprocess.ts` | `pnpm email:reprocess <s3 key>`: run one stored email through again |

Both SNS routes: confirm the subscription once, then accept only signed
messages from our topics. Processing the same email twice does nothing the
second time (`messages.message_id` is unique).

## Sending before going live

While SES is in the sandbox, it only sends to verified addresses. Verify your
Gmail and one other test address, and build Step 6 against those.

## DNS, in order

| When | Record |
|---|---|
| Step 0 | SES DKIM: 3 CNAMEs |
| Step 0 | Custom MAIL FROM `mail.peyyala.com`: its MX and SPF TXT |
| Step 6 | SPF on `peyyala.com`: add `include:amazonses.com` **next to** Brevo's include while both exist |
| Step 6 | DMARC `_dmarc.peyyala.com`: `p=none` with reports to `hello@`, tightened after a month |
| Step 10 | MX `peyyala.com` → `inbound-smtp.<region>.amazonaws.com` |
| Step 10 | Remove Brevo's DKIM, its SPF include and its verification records |

Log every DNS change in `logs/` with the time it was made.

## Retiring Brevo

Brevo was set up in October for the old app's emails
([phase-d-01 to 04](../../deployment_october_2026/)). After the go-live tests:

1. Remove `BREVO_API_KEY` and the old `MAIL_FROM` from the laptop and server `.env`.
2. Delete the API keys in Brevo.
3. Remove Brevo's DNS records (table above).
4. Leave or close the Brevo account (free plan, nothing to cancel).

## Correction to admin/01-inbox-email.md

It says "behind Nginx"; the server runs **Caddy**. Fixed there.
