# Backend: visitors

Part of the [backend plan](00-overview.md), Step 8.

The dashboard shows visitors today, this week, this month and the last 30
days, and where they came from. Counted without cookies, so the site needs no
consent banner, and without storing anyone's IP.

## How

1. The site sends one small beacon per page view
   (`navigator.sendBeacon("/api/visit", …)`) with the path, the referrer and
   any `utm_source`. Skipped on `?preview` and for signed-in admin views.
2. `app/api/visit/route.ts`:
   - Ignores bots (user-agent list) and requests without a browser
     user-agent.
   - `visitor = sha256(daily salt + IP + user-agent)`. The salt is new every
     day and never stored with the data, so a visitor can't be followed
     across days and the hash can't be turned back into an IP.
   - Country from the same GeoLite2 / DB-IP file as the form; device from the
     user-agent.
   - Saves one row in `visits`.
3. The dashboard counts distinct `visitor` per period, and groups `source`
   for "where they came from".
4. A daily clean-up deletes rows older than 90 days (run from the deploy's
   cron or on the first visit of the day).

## Rate and size

A portfolio gets few visits; one row per page view is fine. The route
answers fast and never blocks the page (beacon, no waiting).

## Checks

- A view on the laptop adds a row; a second view the same day doesn't add a visitor.
- A bot user-agent adds nothing.
- `?preview` adds nothing.
- The dashboard's numbers match a manual count.
