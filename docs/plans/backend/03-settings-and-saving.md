# Backend: settings and saving

Part of the [backend plan](00-overview.md), Steps 3 and 5.

## Settings

One config in `shared/server/settings.ts` lists every setting: key, default,
zod check. From it come the seed rows, `getSettings()` and the save action
(DRY rule).

| Setting | Replaces | Default |
|---|---|---|
| `template` | `SITE_TEMPLATE` / `getActiveTemplate()` | `SITE_TEMPLATE`, else `clay` |
| `availability` + `availability_text` | hard-coded `status` in `shared/content/site.ts` | today's values in `site.ts` |
| `public_email`, `sending_email`, `sender_name` | hard-coded Gmail in `site.ts` | `hello@peyyala.com`, `hello@peyyala.com`, `Joshva Peyyala` |

The rules for a non-`peyyala.com` address are in the
[admin plan](../admin/00-overview.md#settings-rules).

`getSettings()` uses `"use cache"` with `cacheTag("settings")`. Each save
action calls `requireAdmin()`, checks the input, writes, then
`updateTag("settings")`, so the next visitor sees the change and the admin
sees it at once.

## From sample data to real saves

`src/admin/state/admin-store.tsx` holds the sample data and every action. The
switch, screen by screen:

1. Pages load their data on the server (server components) and pass it down.
2. Each store action becomes a server action in that module's folder
   (`admin/inbox/actions.ts`, `admin/settings/actions.ts`): `requireAdmin()`,
   zod check, write, update the cache.
3. The client keeps the instant feel with `useOptimistic`, and shows the
   existing toast with undo where 25 has one.
4. Errors show as a toast; nothing is half-saved (one transaction per action).
5. When a screen no longer uses sample data, its part of `admin/mock/` is
   deleted.

## Inbox actions

| Action | Writes |
|---|---|
| Open a conversation | `unread = false` |
| Star, archive, move to spam, not spam | `starred`, `folder` |
| Report spam | `folder = spam` + a `blocked_senders` row |
| Delete | Removes the conversation, its messages and attachment files in S3 (after the undo window) |
| Status (New, Replied, In talks, Won, Closed) | `status` |
| Notes | `note` |
| Reply / new email | Step 6, [05-email.md](05-email.md) |

Search runs in the database (`ilike` on name, email, subject and message
text). Enough for a portfolio's volume; full-text search can come later.
