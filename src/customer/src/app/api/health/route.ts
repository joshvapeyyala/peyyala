// Whether the site is up, and which commit it runs. scripts/deploy.sh waits
// for this after a restart (and switches back if it never says ok); uptime
// monitoring uses it too. Public, so it says nothing beyond ok and the commit.
import { connection } from "next/server";
import { env } from "@/backend/env";

export async function GET() {
  // Answered on every request, never prerendered or cached
  await connection();
  const commit = env.buildCommit;
  return Response.json({ ok: true, commit }, { headers: { "Cache-Control": "no-store" } });
}
