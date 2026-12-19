// Every environment setting, read and checked once. No other file reads
// process.env directly.
import { isTemplateId, templateIds, type TemplateId } from "./lists/templates";

function siteTemplate(): TemplateId | undefined {
  const value = process.env.SITE_TEMPLATE;
  if (!value) return undefined;
  if (!isTemplateId(value)) {
    throw new Error(`SITE_TEMPLATE is "${value}", but it must be one of: ${templateIds.join(", ")}.`);
  }
  return value;
}

/** Settings that must be there; read when first used, so a page that never needs one still builds */
function required(name: string, hint: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. ${hint}`);
  return value;
}

export const env = {
  /** Postgres: docker-compose.yml locally, RDS in production */
  databaseUrl: () => required("DATABASE_URL", "Copy it from .env.example into .env.local."),
  /** The live template until the admin saves one (optional) */
  siteTemplate: siteTemplate(),
  /** The commit this build was made from (set by next.config.ts) */
  buildCommit: process.env.BUILD_COMMIT ?? "unknown",
  isDev: process.env.NODE_ENV === "development",
};
