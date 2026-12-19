// What the admin decides about the site. For now only the live template, from
// SITE_TEMPLATE or the default; it moves to the database with the admin's Settings.
import "server-only";
import { defaultTemplate, type TemplateId } from "@peyyala/lists/templates";
import { env } from "./env";

export async function getActiveTemplate(): Promise<TemplateId> {
  return env.siteTemplate ?? defaultTemplate;
}
