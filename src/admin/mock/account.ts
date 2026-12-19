// SAMPLE account and settings until sign-in (step 6) and the settings table
// (step 4) exist. The site's current wording is the starting availability.
import { site } from "@/customer/src/frontend/content/site";
import type { Availability, MailSettings } from "../types";

/** The Google account allowed in, and its last sign-in */
export const sampleAccount = {
  name: site.person.name,
  firstName: site.person.firstName,
  initials: site.person.initials,
  email: site.person.email,
  lastSignIn: "Today, 09:12 · Edge on Windows",
};

export const sampleAvailability: Availability = { id: "open", text: site.hero.status };

export const sampleMail: MailSettings = {
  address: "hello@peyyala.com",
  sendAddress: "hello@peyyala.com",
  name: site.person.name,
  oldAddresses: [],
};
