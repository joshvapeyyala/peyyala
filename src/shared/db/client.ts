// Connects to a database. Each portal passes its own address, so each can sign
// in to Postgres as its own user. Server code and the db scripts only.
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./peyyala/schema";

// One pool per address and process. Development's hot reloads re-run this
// module, so pools are kept on globalThis instead of opening new ones.
const shared = globalThis as unknown as { pgPools?: Map<string, Pool> };
const pools = (shared.pgPools ??= new Map<string, Pool>());

export function connect(url: string) {
  let pool = pools.get(url);
  if (!pool) {
    pool = new Pool({ connectionString: url, max: 10 });
    // Without this, Postgres restarting would crash the whole app
    pool.on("error", (error) => console.error("Database connection lost:", error.message));
    pools.set(url, pool);
  }
  return { pool, db: drizzle({ client: pool, schema, casing: "snake_case" }) };
}

export type Db = ReturnType<typeof connect>["db"];
