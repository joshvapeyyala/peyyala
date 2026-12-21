# Database tables and columns

> **The old site.** Still what runs on peyyala.com, but not the code in this
> branch. Delete this page once the new portals are live.

PostgreSQL, managed with Drizzle. The source of truth is
`src/server/db/schema.ts`. Migrations are in `src/server/db/migrations/`.

- **Naming:** the schema file uses camelCase, and Postgres stores the names in
  snake_case (`urlLabel` → `url_label`). This document uses the database names.
- **Ordering:** `position` is the order the admin arranged a list in (0 first).
- **Text lists:** `text[]` columns default to an empty list `{}`.
- **Timestamps:** all `timestamptz`. `updated_at` is set automatically on every
  update.

**14 tables** in total: 8 for site content, 1 for site settings, 1 for contact
messages and 4 for admin sign-in.

| Group | Tables |
|---|---|
| Projects | `projects` |
| Profile & resume | `profile`, `jobs`, `roles`, `skill_groups`, `education` |
| Services | `services`, `process_steps` |
| Site settings | `site_settings` |
| Contact | `messages` |
| Admin sign-in (Better Auth) | `auth_users`, `auth_sessions`, `auth_accounts`, `auth_verifications` |

## Enums

| Enum | Values |
|---|---|
| `project_status` | `live`, `in-progress`, `archived` |
| `message_topic` | `job`, `project`, `other` |

---

## Projects

### `projects`

One row per portfolio project.

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | integer | no | Primary key, identity |
| `slug` | text | no | Unique, used in the URL (`/projects/<slug>`) |
| `name` | text | no | |
| `category` | text | no | |
| `summary` | text | no | |
| `role` | text | no | |
| `url` | text | no | Link to the live project |
| `url_label` | text | no | Text shown for the link |
| `status` | project_status | no | `live`, `in-progress` or `archived` |
| `stack` | text[] | no | Technologies used |
| `highlights` | text[] | no | |
| `screenshot` | jsonb | yes | `{ src, width, height, alt }` |
| `case_study` | jsonb | yes | Any of `metrics` (`[{ label, value }]`), `problem`, `approach`, `architecture`, `outcome`. Null when empty |
| `position` | integer | no | List order |
| `created_at` | timestamptz | no | Default now |
| `updated_at` | timestamptz | no | Default now, updated on change |

---

## Profile & resume

### `profile`

Single-row table: a check constraint (`profile_single_row`) keeps `id = 1`.

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | integer | no | Primary key, always 1 |
| `first_name` | text | no | |
| `last_name` | text | no | |
| `title` | text | no | Job title |
| `tagline` | text | no | |
| `summary` | text | no | |
| `location` | text | no | |
| `email` | text | no | Public contact email |
| `linkedin` | text | no | |
| `github` | text | no | |
| `resume_pdf` | text | no | URL of the uploaded resume |
| `open_to_work` | boolean | no | |
| `open_to_work_label` | text | no | |
| `years_of_experience` | text | no | |
| `learning` | text[] | no | |
| `tech_strip` | text[] | no | The scrolling tech strip on the home page |
| `updated_at` | timestamptz | no | |

### `jobs`

Companies in the experience section.

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | integer | no | Primary key, identity |
| `company` | text | no | |
| `location` | text | no | |
| `position` | integer | no | List order |

### `roles`

Roles held at a company. Deleting a job deletes its roles (cascade).

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | integer | no | Primary key, identity |
| `job_id` | integer | no | → `jobs.id`, on delete cascade |
| `title` | text | no | |
| `start` | text | no | Free text, e.g. "Jan 2024" |
| `end` | text | no | Free text, e.g. "Present" |
| `points` | text[] | no | Bullet points |
| `position` | integer | no | Order within the job |

### `skill_groups`

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | integer | no | Primary key, identity |
| `label` | text | no | Group name, e.g. "Frontend" |
| `items` | text[] | no | Skills in the group |
| `position` | integer | no | List order |

### `education`

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | integer | no | Primary key, identity |
| `degree` | text | no | |
| `school` | text | no | |
| `position` | integer | no | List order |

---

## Services

### `services`

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | integer | no | Primary key, identity |
| `title` | text | no | |
| `description` | text | no | |
| `examples` | text[] | no | |
| `position` | integer | no | List order |

### `process_steps`

The "How I work" steps. Step numbers (01, 02…) come from `position` and aren't
stored.

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | integer | no | Primary key, identity |
| `title` | text | no | |
| `text` | text | no | |
| `position` | integer | no | List order |

---

## Site settings

### `site_settings`

Single-row table (`site_settings_single_row` keeps `id = 1`). The design and
palette chosen in Admin → Appearance. Values are checked against
`src/content/themes.ts` when saved.

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | integer | no | Primary key, always 1 |
| `design` | text | no | |
| `palette` | text | no | |
| `updated_at` | timestamptz | no | |

---

## Contact

### `messages`

Messages from the public contact form, shown in Admin → Inbox.

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | integer | no | Primary key, identity |
| `topic` | message_topic | no | `job`, `project` or `other` |
| `name` | text | no | |
| `email` | text | no | |
| `company` | text | yes | |
| `message` | text | no | |
| `created_at` | timestamptz | no | Default now |
| `read_at` | timestamptz | yes | Null until marked read |
| `sender_hash` | text | yes | One-way hash of the sender's IP (never the IP itself), used for rate limiting |

Index: `messages_sender_created_idx` on (`sender_hash`, `created_at`).

---

## Admin sign-in (Better Auth)

The tables Better Auth needs. Ids are text because Better Auth generates them.
Only the Google account in `ADMIN_EMAIL` can ever get a row in `auth_users`.

### `auth_users`

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | text | no | Primary key |
| `name` | text | no | |
| `email` | text | no | Unique |
| `email_verified` | boolean | no | Default false |
| `image` | text | yes | Profile picture URL |
| `created_at` | timestamptz | no | |
| `updated_at` | timestamptz | no | |

### `auth_sessions`

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | text | no | Primary key |
| `token` | text | no | Unique |
| `user_id` | text | no | → `auth_users.id`, on delete cascade |
| `expires_at` | timestamptz | no | |
| `ip_address` | text | yes | |
| `user_agent` | text | yes | |
| `created_at` | timestamptz | no | |
| `updated_at` | timestamptz | no | |

Index: `auth_sessions_user_id_idx` on `user_id`.

### `auth_accounts`

The linked Google account.

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | text | no | Primary key |
| `account_id` | text | no | Google's id for the account |
| `provider_id` | text | no | e.g. `google` |
| `user_id` | text | no | → `auth_users.id`, on delete cascade |
| `access_token` | text | yes | |
| `refresh_token` | text | yes | |
| `id_token` | text | yes | |
| `access_token_expires_at` | timestamptz | yes | |
| `refresh_token_expires_at` | timestamptz | yes | |
| `scope` | text | yes | |
| `password` | text | yes | Unused: there's no email/password sign-in |
| `created_at` | timestamptz | no | |
| `updated_at` | timestamptz | no | |

Index: `auth_accounts_user_id_idx` on `user_id`.

### `auth_verifications`

Short-lived values for the OAuth round trip (state, PKCE verifier).

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | text | no | Primary key |
| `identifier` | text | no | |
| `value` | text | no | |
| `expires_at` | timestamptz | no | |
| `created_at` | timestamptz | no | |
| `updated_at` | timestamptz | no | |

Index: `auth_verifications_identifier_idx` on `identifier`.

---

## Relationships

```
jobs 1 ──< roles                (roles.job_id, cascade)
auth_users 1 ──< auth_sessions  (auth_sessions.user_id, cascade)
auth_users 1 ──< auth_accounts  (auth_accounts.user_id, cascade)
```

All other tables stand alone.
