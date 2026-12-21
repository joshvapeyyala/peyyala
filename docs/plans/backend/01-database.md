# Backend: database

Part of the [backend plan](00-overview.md), Step 1.

## Setup

Same tools as the old app (its code is in git at `af0614f^`, under
`src/server/db/`, and is worth copying from):

| Piece | Where |
|---|---|
| Connection (`pg` pool, SSL on RDS) | `src/shared/server/db/client.ts` |
| Shared runner for db scripts (loads `.env.local`, one-line errors, exit code 1) | `src/shared/server/db/script.ts` |
| Tables | `src/shared/server/db/schema.ts` |
| Migrate script (all-or-nothing, clear errors, `--pending`) | `src/shared/server/db/migrate.ts` |
| Generated migrations | `src/shared/server/db/migrations/` |
| Starting rows | `src/shared/server/db/seed.ts` |
| Drizzle Kit settings | `drizzle.config.ts` |
| Laptop database | `docker-compose.yml` (PostgreSQL 18) |

Scripts: `db:up`, `db:generate`, `db:migrate`, `db:migrate --pending`,
`db:seed`, `db:studio`. The seed only adds missing settings, never
overwrites a saved one, so it is safe on every deploy.

The migrate script behaves exactly as described in
[deployment 05-migrations](../../deployment_october_2026/05-migrations.md),
including its rule: **a migration must not break the code still running.**

The database URL comes through `shared/env.ts`, like every other setting.

## Fresh start for `peyyala_prod`

The production database still holds the deleted app's tables and its three
applied migrations. New migrations start again at `0000`, so:

1. Dump `peyyala_prod` to the backups bucket (`pg_dump`, named `pre-rebuild`).
2. Drop and recreate the `public` and `drizzle` schemas (the database user and its rights stay).
3. The go-live deploy applies the new migrations and the seed.

The laptop database: the old app’s copy was saved to
`C:/Users/J/source/backups/peyyala-laptop-pre-rebuild-2026-12-04.sql`, then
cleared (done 2026-12-04).

## Tables

**12 tables**: 8 made by `0000_init` (Step 1) and 4 for sign-in (Step 2).
This section is the reference for every table and column; it matches
`src/shared/server/db/schema.ts`. Change both together.

| # | Table | What it holds | Made in |
|---|---|---|---|
| 1 | [settings](#settings) | Site settings saved by the admin | Step 1 |
| 2 | [contacts](#contacts) | One row per person (email address) | Step 1 |
| 3 | [conversations](#conversations) | One row per thread (one subject) | Step 1 |
| 4 | [messages](#messages) | Every message in a thread | Step 1 |
| 5 | [attachments](#attachments) | Files on a message (the files are in S3) | Step 1 |
| 6 | [blocked_senders](#blocked_senders) | Addresses reported as spam | Step 1 |
| 7 | [rate_limits](#rate_limits) | Contact form tries per visitor | Step 1 |
| 8 | [visits](#visits) | Page views, counted without cookies | Step 1 |
| 9 | [user](#user) | The admin's account | Step 2 |
| 10 | [session](#session) | Signed-in sessions | Step 2 |
| 11 | [account](#account) | The Google account linked to the user | Step 2 |
| 12 | [verification](#verification) | Short-lived sign-in checks | Step 2 |

Drizzle also keeps `drizzle.__drizzle_migrations`, its list of applied
migrations. Never edit it by hand.

**Conventions:** names are snake_case in the database (camelCase in the
code). Times are `timestamptz` (stored in UTC). Ids are `uuid`, made by the
database (`gen_random_uuid()`), except where noted. "null" means the column
may be empty; anything else is required.

### Allowed values (database enums)

Made from the lists in `src/shared/choices.ts`, so the database, the input
checks and the screens can't drift apart.

| Enum | Values | Used by |
|---|---|---|
| `via` | `form`, `email` | conversations.via, messages.via |
| `topic` | `app`, `fix`, `hiring`, `hi` | conversations.topic |
| `status` | `new`, `replied`, `talks`, `won`, `closed` | conversations.status |
| `folder` | `inbox`, `archived`, `spam` | conversations.folder |
| `delivery` | `sending`, `delivered`, `bounced`, `complaint` | messages.delivery |
| `device` | `phone`, `tablet`, `desktop` | visits.device |

Adding a value is a safe migration; removing or renaming one is not (see the
rule in [05-migrations](../../deployment_october_2026/05-migrations.md)).

### settings

One row per setting. Read by the site, written by the admin. The keys, their
defaults and their checks are one config, `SETTINGS` in
`src/shared/server/settings.ts`; `pnpm db:seed` adds any missing key at its
default and never overwrites a saved one.

| Column | Type | Notes |
|---|---|---|
| key | text, primary key | One of the keys below |
| value | jsonb | |
| updated_at | timestamptz | Default now |

| Key | Value | Default |
|---|---|---|
| `template` | `"clay"` or `"clean"` | `SITE_TEMPLATE`, else `"clay"` |
| `availability` | `"open"`, `"limited"` or `"busy"` | `"open"` |
| `availabilityText` | Text shown at the top of the site, up to 60 characters | The site's current wording |
| `publicEmail` | Any address; shown on the site, used as Reply-To | `"hello@peyyala.com"` |
| `sendingEmail` | An `@peyyala.com` address replies are sent from | `"hello@peyyala.com"` |
| `senderName` | Name on sent emails, up to 80 characters | `"Joshva Peyyala"` |
| `oldEmails` | List of earlier `@peyyala.com` addresses that still deliver to the Inbox | `[]` |

### contacts

One row per person. Groups their conversations, so the Inbox's side panel can
list all of them.

| Column | Type | Notes |
|---|---|---|
| id | uuid, primary key | |
| email | text, unique | Lower-cased |
| name | text | The latest name they used |
| color | text | Their avatar colour in the admin |
| created_at | timestamptz | Default now |

### conversations

One row per thread: one subject. A contact can have any number. Threading
rules are in [admin/01-inbox-email.md](../admin/01-inbox-email.md#threading-one-conversation-per-subject).

| Column | Type | Notes |
|---|---|---|
| id | uuid, primary key | |
| via | `via` | How it started |
| contact_id | uuid → contacts.id | Deleting the contact deletes its conversations |
| subject | text | Without `Re:`. Form: what they typed, or "<topic>: <first words>" |
| topic | `topic`, null | From the form's "What do you need?"; empty for emails |
| status | `status` | Default `new`; becomes `replied` on your first reply |
| folder | `folder` | Default `inbox` |
| starred | boolean | Default false |
| unread | boolean | Default true |
| note | text | Your private notes. Default empty |
| location | text, null | "City, Country" from the IP at the moment they sent it; the IP is dropped. Form only |
| time_zone | text, null | Their browser's time zone, e.g. `Asia/Kolkata`. Form only |
| source | text, null | Referrer or `utm_source`: how they found you. Form only |
| device | text, null | e.g. "Phone · Chrome". Form only |
| template | text, null | The live template when they sent it. Form only |
| page | text, null | Where the form was sent from. Form only |
| timeline | text, null | When they want it done, if they said. Form only |
| utc_offset | integer, null | Minutes from UTC, from an email's Date header (+0530 = 330). Email only |
| created_at | timestamptz | Default now |
| last_message_at | timestamptz | The Inbox list sorts by it. Default now |

Indexes: `(folder, last_message_at desc)` for the Inbox list; `(contact_id)`
for "all conversations with this person".

### messages

Every message in a thread, theirs and yours.

| Column | Type | Notes |
|---|---|---|
| id | uuid, primary key | |
| conversation_id | uuid → conversations.id | Deleting the conversation deletes its messages |
| from_me | boolean | True for your replies and new emails |
| via | `via` | How this message came in. A form conversation's answers come by email |
| body_text | text | The message as plain text |
| quoted_text | text, null | The quoted earlier email, folded away in the thread |
| message_id | text, null | The email's `Message-ID` (ours or theirs), for threading. Unique when set; form messages have none |
| in_reply_to | text, null | The `Message-ID` it answers |
| s3_key | text, null | The raw received email in the mail bucket |
| delivery | `delivery`, null | Your messages only: sending, delivered, bounced, complaint |
| delivery_note | text, null | Why it wasn't delivered |
| created_at | timestamptz | Default now |

Indexes: `(conversation_id, created_at)` for a thread; unique
`(message_id)` where set, so the same email processed twice is saved once.

### attachments

Files on a message. The files are in S3 and download through a short signed
link.

| Column | Type | Notes |
|---|---|---|
| id | uuid, primary key | |
| message_id | uuid → messages.id | Deleting the message deletes these rows (the S3 files are removed by the delete action) |
| file_name | text | |
| content_type | text | e.g. `application/pdf` |
| size_bytes | integer | |
| s3_key | text | Where the file is in the mail bucket |

Index: `(message_id)`.

### blocked_senders

"Report spam" in the Inbox. Mail from these addresses goes straight to Spam.
A separate table, so an address can be blocked without being a contact.

| Column | Type | Notes |
|---|---|---|
| email | text, primary key | Lower-cased |
| created_at | timestamptz | Default now |

### rate_limits

Contact form tries per visitor (5 per hour), see
[04-contact-form.md](04-contact-form.md). The IP is never stored.

| Column | Type | Notes |
|---|---|---|
| key | text, primary key | A hash of the IP and the hour |
| count | integer | Tries so far. Default 0 |
| expires_at | timestamptz | Rows past this are deleted |

### visits

One row per page view, for the dashboard's visitor numbers, see
[06-visitors.md](06-visitors.md). Rows older than 90 days are deleted.

| Column | Type | Notes |
|---|---|---|
| id | bigserial, primary key | A counting number, not a uuid |
| day | date | |
| visitor | text | A hash that changes every day; never the IP |
| path | text | The page viewed |
| source | text, null | Referrer host or `utm_source` |
| country | text, null | From the IP, which is then dropped |
| device | `device` | |
| created_at | timestamptz | Default now |

Index: `(day, visitor)`, which also serves lookups by day alone.

### Sign-in tables (Step 2)

Made by better-auth's generator for its Drizzle adapter. The columns below
are better-auth's standard set; check them against what it generates in
Step 2 and update this section. Only one person ever signs in (you).

#### user

| Column | Type | Notes |
|---|---|---|
| id | text, primary key | Made by better-auth |
| name | text | From Google |
| email | text, unique | Must be `ADMIN_EMAIL` |
| email_verified | boolean | |
| image | text, null | Google profile picture |
| created_at, updated_at | timestamptz | |

#### session

| Column | Type | Notes |
|---|---|---|
| id | text, primary key | |
| token | text, unique | What the session cookie carries |
| user_id | text → user.id | |
| expires_at | timestamptz | 30 days, renewed while in use |
| ip_address | text, null | Your own sign-ins only (for "last sign-in" on the profile menu) |
| user_agent | text, null | e.g. "Edge on Windows" for the profile menu |
| created_at, updated_at | timestamptz | |

#### account

| Column | Type | Notes |
|---|---|---|
| id | text, primary key | |
| user_id | text → user.id | |
| provider_id | text | `google` |
| account_id | text | Your Google account's id |
| access_token, refresh_token, id_token | text, null | From Google |
| access_token_expires_at, refresh_token_expires_at | timestamptz, null | |
| scope | text, null | |
| password | text, null | Unused (Google only) |
| created_at, updated_at | timestamptz | |

#### verification

| Column | Type | Notes |
|---|---|---|
| id | text, primary key | |
| identifier | text | What is being checked (e.g. the sign-in's state) |
| value | text | |
| expires_at | timestamptz | Minutes, then useless |
| created_at, updated_at | timestamptz | |

## How the tables connect

```
contacts 1 ─── * conversations 1 ─── * messages 1 ─── * attachments
user     1 ─── * session
user     1 ─── * account
settings, blocked_senders, rate_limits, visits, verification: stand alone
```

Deleting a contact removes its conversations, their messages and attachment
rows (cascade). Attachment files in S3 are removed by the delete action.
