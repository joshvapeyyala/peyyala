# Inbox: data

Part of the [admin plan](00-overview.md).

The Inbox uses four tables: **contacts** (one per person), **conversations**
(one per thread), **messages** and **attachments**, plus **blocked_senders**
for "Report spam".

Every table and column is described in one place,
[backend/01-database.md](../backend/01-database.md#tables), which matches the
code in `src/shared/server/db/schema.ts`.
