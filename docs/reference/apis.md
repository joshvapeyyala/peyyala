# APIs

> **The old site.** Still what runs on peyyala.com, but not the code in this
> branch. Delete this page once the new portals are live.

The app exposes **16 server-side endpoints**:

- **2 API routes** under `src/app/api/` (normal URLs you can call)
- **14 server actions** (`"use server"` functions). Next.js turns each one into
  a POST endpoint that its own forms and buttons call. They have no URL of
  their own to call by hand.

Pages don't need GET APIs to read data: they're server components that query
the database directly (see `src/lib/content.ts` and [database.md](database.md)).

## Summary

| # | Endpoint | Type | Who can call it | Tables |
|---|---|---|---|---|
| 1 | `GET /api/health` | API route | Anyone | (none, `select 1`) |
| 2 | `GET, POST /api/auth/*` | API route | Anyone (sign-in only lets the admin through) | `auth_*` |
| 3 | `sendMessage` | Server action | Anyone (public contact form) | `messages` |
| 4 | `saveProject` | Server action | Admin | `projects` |
| 5 | `reorderProjects` | Server action | Admin | `projects` |
| 6 | `deleteProject` | Server action | Admin | `projects` |
| 7 | `uploadScreenshot` | Server action | Admin | `projects` |
| 8 | `removeScreenshot` | Server action | Admin | `projects` |
| 9 | `setRead` | Server action | Admin | `messages` |
| 10 | `markAllRead` | Server action | Admin | `messages` |
| 11 | `deleteMessage` | Server action | Admin | `messages` |
| 12 | `saveProfile` | Server action | Admin | `profile`, `jobs`, `roles`, `skill_groups`, `education` |
| 13 | `uploadResume` | Server action | Admin | `profile` |
| 14 | `saveTheme` | Server action | Admin | `site_settings` |
| 15 | `saveServices` | Server action | Admin | `services`, `process_steps` |

(Row 2 counts as two endpoints, GET and POST, which makes 16.)

## How admin access is checked

- `src/proxy.ts` runs before every `/admin` request. Without a session cookie
  it redirects to `/admin/login`. This is only a quick check and doesn't verify
  the session.
- Every admin server action starts with `requireAdmin()`
  (`src/server/auth.ts`), which verifies the session against the database and
  redirects to `/admin/login` if there isn't a valid one.
- Only the Google account in `ADMIN_EMAIL` can sign in.

Admin actions return `SaveResult`: `{ ok: true, value? }` or
`{ ok: false, message, errors? }`. Input is validated with zod schemas from
`src/lib/schemas.ts`.

---

## API routes

### 1. `GET /api/health`

`src/app/api/health/route.ts`. Used by the deploy script and uptime monitoring.

- Runs `select 1` on the database, with a 3-second limit.
- **200** `{"ok":true,"commit":"<sha>"}` when the database answers.
- **503** `{"ok":false,"error":"database","commit":"<sha>"}` when it doesn't.
- Never cached (`Cache-Control: no-store`). Public, no sign-in.

More detail: `docs/deployment_october_2026/04-health-check.md`.

### 2. `GET, POST /api/auth/[...all]`

`src/app/api/auth/[...all]/route.ts`. A catch-all route that passes every
request to Better Auth (`src/server/auth.ts`), so one file serves all the
sign-in URLs: the Google sign-in redirect and callback, reading the session,
and sign-out.

- Google is the only sign-in method.
- A sign-in from any account other than `ADMIN_EMAIL` is refused with
  `FORBIDDEN` / `NOT_ADMIN`.

---

## Server actions: public site

### 3. `sendMessage(previousState, formData)`

`src/app/(site)/contact/actions.ts`. The contact form.

- **Input (FormData):** `topic` (`job`/`project`/`other`), `name`, `email`,
  `company` (optional), `message`, plus a hidden `website` field.
- **Spam trap:** if `website` is filled in (only bots do that), it answers
  "sent" without saving anything.
- **Rate limits** per visitor (hashed IP): 3 per 10 minutes and 10 per day.
  The whole site accepts 30 per hour.
- Saves the message to `messages`, then emails the admin after responding, so
  a failed email never loses a message.
- **Returns:** `{ status: "sent" }` or
  `{ status: "error", message, errors, values }`. `values` refills the form.

---

## Server actions: admin, Projects

`src/app/admin/(portal)/projects/actions.ts`

### 4. `saveProject(currentSlug, input)`

Creates a project (`currentSlug` = `null`) or updates the one at `currentSlug`.

- Rejects a slug another project already uses.
- New projects go to the end of the list.
- The screenshot's file and size come from the database, not the form. Only
  its alt text can be edited, and it's required when there's a screenshot.
- Redirects to `/admin/projects/<slug>` when the project is new or its slug
  changed.

### 5. `reorderProjects(order)`

Saves the order of the project list. `order` is every slug, first to last. It
fails if projects were added or deleted since the page loaded.

### 6. `deleteProject(slug)`

Deletes the project and its screenshot file, then redirects to
`/admin/projects`.

### 7. `uploadScreenshot(slug, formData)`

Replaces the project's screenshot with an uploaded image (`file`). Width and
height come from the image itself. The existing alt text is kept, otherwise
the form's `alt` is used, then a default. The old file is removed after the
new one is saved. **Returns:** the new `Screenshot`.

### 8. `removeScreenshot(slug)`

Clears the project's screenshot and deletes the file.

---

## Server actions: admin, Inbox

`src/app/admin/(portal)/inbox/actions.ts`

### 9. `setRead(id, read)`

Marks one message read (sets `read_at` to now) or unread (`null`).

### 10. `markAllRead()`

Marks every unread message as read.

### 11. `deleteMessage(id)`

Deletes one message.

---

## Server actions: admin, Profile

`src/app/admin/(portal)/profile/actions.ts`

### 12. `saveProfile(input)`

Saves the whole Profile screen in one transaction: the `profile` row, plus the
experience (`jobs` and `roles`), `skill_groups` and `education` lists. The
lists are replaced wholesale, so a save either lands completely or changes
nothing.

### 13. `uploadResume(formData)`

Replaces the resume PDF (`file`). The download keeps the uploaded file's name.
The old file is removed after the new one is saved. **Returns:** the new file's
URL.

---

## Server actions: admin, Appearance and Services

### 14. `saveTheme(input)`

`src/app/admin/(portal)/appearance/actions.ts`. Switches the public site's
design and palette (`site_settings`).

### 15. `saveServices(input)`

`src/app/admin/(portal)/services/actions.ts`. Replaces the services and the
"How I work" steps in one transaction.

---

## After a save

- Actions that change public content call `updateTag(...)`, so the public site
  shows the change straight away.
- Inbox actions call `refresh()`, which re-renders the Inbox.

## Outgoing calls

These are calls the app makes to other services, not endpoints of its own:

- **Email** (`src/server/mail.ts`): sends the contact-form notification.
- **File storage** (`src/server/storage.ts`): stores screenshots and the
  resume.
