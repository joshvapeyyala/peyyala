// Site settings saved by the admin portal and read by the customer portal.
// SETTINGS lists every one, once: its default and its check. The seed, the
// reads and the admin's saves all come from it.
// For now the live template still comes from SITE_TEMPLATE (or the default);
// Step 3 of docs/plans/backend switches the reads to the database.
import { z } from "zod";
import { AVAILABILITY, AVAILABILITY_MAX, MAIL_DOMAIN, idsOf } from "../lists/choices";
import { site } from "@/customer/src/frontend/content/site";
import { env } from "../env";
import { defaultTemplate, templateIds, type TemplateId } from "../lists/templates";

const peyyalaAddress = z.email().refine((value) => value.endsWith(MAIL_DOMAIN), `Must end with ${MAIL_DOMAIN}`);

/** Every setting: the key it's saved under, its default and its check */
export const SETTINGS = {
  template: { initial: (): TemplateId => env.siteTemplate ?? defaultTemplate, schema: z.enum(templateIds) },
  availability: { initial: () => "open" as const, schema: z.enum(idsOf(AVAILABILITY)) },
  availabilityText: { initial: () => site.hero.status, schema: z.string().trim().min(1).max(AVAILABILITY_MAX) },
  /** Shown on the site and used as Reply-To. Any address. */
  publicEmail: { initial: () => `hello${MAIL_DOMAIN}`, schema: z.email() },
  /** Replies are sent from it; always on peyyala.com */
  sendingEmail: { initial: () => `hello${MAIL_DOMAIN}`, schema: peyyalaAddress },
  senderName: { initial: () => site.person.name, schema: z.string().trim().min(1).max(80) },
  /** Earlier peyyala.com addresses that still deliver to the Inbox */
  oldEmails: { initial: (): string[] => [], schema: z.array(peyyalaAddress) },
} as const;

export type SettingKey = keyof typeof SETTINGS;
export type Settings = { [K in SettingKey]: z.infer<(typeof SETTINGS)[K]["schema"]> };

export async function getActiveTemplate(): Promise<TemplateId> {
  return SETTINGS.template.initial();
}
