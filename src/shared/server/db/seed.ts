// Fills in the starting rows: every setting at its default. Safe to run any
// number of times: a setting already saved is never overwritten.
//   pnpm db:seed
import { runDbScript } from "./script";

runDbScript("Seed failed", async ({ db }) => {
  // Imported here so .env.local is loaded first and a bad setting (such as
  // SITE_TEMPLATE) shows as one clear line
  const { SETTINGS } = await import("../settings");
  const { settings } = await import("./schema");
  const rows = Object.entries(SETTINGS).map(([key, setting]) => ({ key, value: setting.initial() }));
  const added = await db.insert(settings).values(rows).onConflictDoNothing().returning({ key: settings.key });
  console.log(added.length ? `✓ Added settings: ${added.map((row) => row.key).join(", ")}` : "✓ Settings already there. Nothing to add.");
});
