// Site settings saved by the admin portal and read by the customer portal.
// For now the live template comes from SITE_TEMPLATE (or the default); the
// database replaces this later, without any page changing.
import { env } from "../env";
import { defaultTemplate, type TemplateId } from "../templates";

export async function getActiveTemplate(): Promise<TemplateId> {
  return env.siteTemplate ?? defaultTemplate;
}
