// No session cookie: straight to /login, before anything is drawn. This only
// looks whether there is a cookie. requireAdmin() (backend/lib/session.ts)
// checks that it's real, and every page and save calls it.
import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "./backend/lib/env";

export function proxy(request: NextRequest) {
  // A save answers "Please sign in" itself, so a form keeps what you wrote
  const isSave = request.method === "POST" && request.headers.has("next-action");
  if (isSave || getSessionCookie(request)) return NextResponse.next();
  // Not request.url: behind Caddy that can say localhost
  return NextResponse.redirect(new URL("/login", env.authUrl()));
}

export const config = {
  // Everything but the API (it answers 401 itself), the sign-in page and its files
  matcher: ["/((?!api/|_next/|login$|icon\\.svg$).*)"],
};
