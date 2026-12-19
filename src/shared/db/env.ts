// DATABASE_URL for the db scripts and drizzle-kit. The admin looks after the
// database, so it comes from src/admin/.env.local, unless it's already set.
// The scripts always run in this folder (pnpm --filter @peyyala/db).
import { existsSync } from "node:fs";

const FILE = "../../admin/.env.local";

export function databaseUrl() {
  if (existsSync(FILE)) process.loadEnvFile(FILE);
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy src/admin/.env.example to src/admin/.env.local and fill it in.");
  return url;
}
