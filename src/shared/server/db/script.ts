// Runs a database script (migrate, seed) the same way every time: loads
// .env.local like Next.js does, connects, and on failure prints one clear
// line and exits with code 1 (so the deploy script stops), never a stack trace.
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

type Client = typeof import("./client");

export async function runDbScript(failure: string, work: (client: Client) => Promise<void>) {
  let client: Client | undefined;
  try {
    // Imported here, not at the top, so a missing DATABASE_URL is caught below
    client = await import("./client");
    await work(client);
  } catch (error) {
    console.error(`✗ ${failure}: ${describe(error)}`);
    process.exitCode = 1;
  } finally {
    await client?.pool.end();
  }
}

/** The useful words of an error: drizzle wraps SQL errors, and a refused connection has an empty message */
function describe(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const parts = [error.message];
  if (error.cause instanceof Error) parts.push(`(${describe(error.cause)})`);
  if (error instanceof AggregateError) parts.push(...error.errors.map(describe));
  const code = (error as { code?: string }).code;
  if (!error.message && code) parts.push(code === "ECONNREFUSED" ? 'nothing is answering there. Locally, start it with "pnpm db:up".' : code);
  return [...new Set(parts.filter(Boolean))].join(" ");
}
