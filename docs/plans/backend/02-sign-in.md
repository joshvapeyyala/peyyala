# Backend: sign-in

Part of the [backend plan](00-overview.md), Step 2.

## How it works

- **better-auth** with its Drizzle adapter and the Google provider, mounted at
  `app/api/auth/[...all]/route.ts`. The old app did exactly this
  (`af0614f^:src/server/auth.ts`).
- Google OAuth client: the existing **Peyyala web** in the Google Cloud
  project `peyyala`. Its origins and redirect URIs for `localhost:3000` and
  `peyyala.com` are already set ([phase-d-05](../../deployment_october_2026/phase-d-05-google-oauth.md)).
  It stays in Testing mode with the admin as its only test user.
- **Only `ADMIN_EMAIL` gets in.** Any other Google account is refused before
  a session is made and sent to `/admin/login?error=denied` (the wrong-account
  screen already built).
- Sessions last 30 days, renewed while in use. Cookies are `Secure`,
  `HttpOnly`, `SameSite=Lax`.

## Where the check runs

| Layer | What it does | Why |
|---|---|---|
| `src/proxy.ts` | No session cookie on `/admin/*` (except `/admin/login`) → redirect to `/admin/login` | Fast; avoids rendering the shell for strangers. **Not** a security check. |
| `requireAdmin()` in `shared/server/auth.ts` | Reads the session, checks the email; redirects or throws if not the admin | The real check |
| `(portal)/layout.tsx` | Calls `requireAdmin()` | Every admin page |
| Every admin server action and admin route | Calls `requireAdmin()` first | Server actions can be called directly, without the page |

Read before building: `node_modules/next/dist/docs/app/guides/authentication.md`,
`authentication-with-cache-components.md` and `data-security.md`
(Next.js 16.5 with `cacheComponents` on).

## Settings needed

`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`, `ADMIN_EMAIL`. The Google values are already in the
laptop's `.env.local` and the server's `.env`; check the others are still
there.

## Checks

| Case | Expected |
|---|---|
| Signed out, open `/admin/inbox` | Sign-in page |
| Another Google account | Wrong-account page, no session row |
| Admin account | Dashboard |
| Call an admin server action without a session | Refused |
| Sign out | Back to sign-in; old cookie no longer works |
