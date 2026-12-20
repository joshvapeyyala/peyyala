// Checks it's you. Every data.ts calls requireAdmin() first, and every save
// goes through runAction(), which answers 401:
// the layout's check isn't enough, since a save can be called without opening
// the page.
import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getAuth, isAdmin } from "./auth";

/** Who's signed in, or null. Looked up once per request, however many ask. */
export const getAdmin = cache(async () => {
  // First, so the build stops here: it has no request, and no secrets
  const request = await headers();
  const found = await getAuth().api.getSession({
    headers: request,
    // A page can't send a new cookie, so it must not renew the session. The
    // profile menu does, through /api/auth/get-session.
    query: { disableRefresh: true },
  });
  // Checked again here, so changing ADMIN_EMAIL shuts out the old account
  return found && isAdmin(found.user) ? { name: found.user.name, email: found.user.email } : null;
});

export async function requireAdmin() {
  return (await getAdmin()) ?? redirect("/login");
}
