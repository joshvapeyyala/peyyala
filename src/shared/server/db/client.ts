// The database connection, shared by every query. Server code and the db
// scripts import it; nothing sent to the browser may.
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../../env";
import * as schema from "./schema";

// One pool per process. In development, hot reloads re-run this module, so the
// pool is kept on globalThis instead of opening a new one on every edit.
const globalForDb = globalThis as unknown as { pgPool?: Pool };
const pool = globalForDb.pgPool ?? new Pool({ connectionString: env.databaseUrl(), max: 10 });
if (env.isDev) globalForDb.pgPool = pool;

export const db = drizzle({ client: pool, schema, casing: "snake_case" });
export { pool };
