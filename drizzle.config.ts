// drizzle-kit settings: where the schema is, where migrations go, which
// database to apply them to. Env vars load the same way Next.js loads them.
import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

loadEnvConfig(process.cwd());

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/shared/server/db/schema.ts",
  out: "./src/shared/server/db/migrations",
  casing: "snake_case",
  dbCredentials: { url: process.env.DATABASE_URL! },
  strict: true,
  verbose: true,
});
