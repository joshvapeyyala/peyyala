// drizzle-kit settings: where the tables are, where migrations go, and which
// database to apply them to
import { defineConfig } from "drizzle-kit";
import { databaseUrl } from "./env";

export default defineConfig({
  dialect: "postgresql",
  schema: "./peyyala/schema/index.ts",
  out: "./peyyala/migrations",
  casing: "snake_case",
  dbCredentials: { url: databaseUrl() },
  strict: true,
  verbose: true,
});
