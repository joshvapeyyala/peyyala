// Every environment setting, read and checked once. No other file reads
// process.env directly.
import { isTemplateId, templateIds, type TemplateId } from "./templates";

function siteTemplate(): TemplateId | undefined {
  const value = process.env.SITE_TEMPLATE;
  if (!value) return undefined;
  if (!isTemplateId(value)) {
    throw new Error(`SITE_TEMPLATE is "${value}", but it must be one of: ${templateIds.join(", ")}.`);
  }
  return value;
}

export const env = {
  /** The live template until the admin saves one (optional) */
  siteTemplate: siteTemplate(),
  /** The commit this build was made from (set by next.config.ts) */
  buildCommit: process.env.BUILD_COMMIT ?? "unknown",
  isDev: process.env.NODE_ENV === "development",
};
