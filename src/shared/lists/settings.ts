// Site settings: the admin saves them, the customer portal reads them.
// SETTINGS lists every one, once: its default and its check. The seed, the
// reads and the saves all come from it.
import { z } from "zod";
import { AVAILABILITY, AVAILABILITY_MAX, MAIL_DOMAIN, idsOf } from "./choices";
import { defaultTemplate, templateIds, type TemplateId } from "./templates";

const peyyalaAddress = z.email().refine((value) => value.endsWith(MAIL_DOMAIN), `Must end with ${MAIL_DOMAIN}`);

/** Every setting: the key it's saved under, its default and its check */
export const SETTINGS = {
  template: { initial: defaultTemplate as TemplateId, schema: z.enum(templateIds) },
  availability: { initial: "open" as const, schema: z.enum(idsOf(AVAILABILITY)) },
  availabilityText: { initial: AVAILABILITY.open.text as string, schema: z.string().trim().min(1).max(AVAILABILITY_MAX) },
  /** Shown on the site and used as Reply-To. Any address. */
  publicEmail: { initial: `hello${MAIL_DOMAIN}`, schema: z.email() },
  /** Replies are sent from it; always on peyyala.com */
  sendingEmail: { initial: `hello${MAIL_DOMAIN}`, schema: peyyalaAddress },
  senderName: { initial: "Joshva Peyyala", schema: z.string().trim().min(1).max(80) },
  /** Earlier peyyala.com addresses that still deliver to the Inbox */
  oldEmails: { initial: [] as string[], schema: z.array(peyyalaAddress) },
} as const;

export type SettingKey = keyof typeof SETTINGS;
export type Settings = { [K in SettingKey]: z.infer<(typeof SETTINGS)[K]["schema"]> };
