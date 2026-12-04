// The fixed choice lists both portals and the database share. Each list is
// written once: the database's allowed values, the input checks, the site's
// contact form and the admin's controls all come from here. How the admin
// draws them (colours, icons) stays in src/admin/options.ts.

/** Availability shown at the top of the site. `text` is the default wording. */
export const AVAILABILITY = {
  open: { label: "Available", hint: "Taking new projects and roles", text: "Available for projects & roles" },
  limited: { label: "Limited", hint: "Busy, but open to small jobs", text: "Booked until February · open to small jobs" },
  busy: { label: "Not available", hint: "Not taking new work", text: "Not taking new work right now" },
} as const;
export const AVAILABILITY_MAX = 60;

/** Where a conversation stands */
export const STATUSES = {
  new: { label: "New" },
  replied: { label: "Replied" },
  talks: { label: "In talks" },
  won: { label: "Won" },
  closed: { label: "Closed" },
} as const;

/** What a visitor picks in the contact form ("What do you need?") */
export const TOPICS = {
  app: { label: "New app" },
  fix: { label: "Fix an app" },
  hiring: { label: "Hiring" },
  hi: { label: "Just saying hi" },
} as const;

/** How a conversation or message came in */
export const VIA = {
  form: { label: "Contact form" },
  email: { label: "Email" },
} as const;

/** Where a conversation is kept. Unread and starred are flags, not folders. */
export const FOLDERS = {
  inbox: { label: "Inbox" },
  archived: { label: "Archived" },
  spam: { label: "Spam" },
} as const;

/** What happened to an email I sent */
export const DELIVERY = {
  sending: { label: "Sending" },
  delivered: { label: "Delivered" },
  bounced: { label: "Not delivered" },
  complaint: { label: "Marked as spam" },
} as const;

/** What a visit came from */
export const DEVICES = {
  phone: { label: "Phone" },
  tablet: { label: "Tablet" },
  desktop: { label: "Desktop" },
} as const;

export type AvailabilityId = keyof typeof AVAILABILITY;
export type StatusId = keyof typeof STATUSES;
export type TopicId = keyof typeof TOPICS;
export type Via = keyof typeof VIA;
export type StoredFolder = keyof typeof FOLDERS;
export type DeliveryId = keyof typeof DELIVERY;
export type DeviceId = keyof typeof DEVICES;

/** A list's ids as a non-empty tuple, the shape database enums and zod need */
export const idsOf = <T extends Record<string, unknown>>(list: T) =>
  Object.keys(list) as [keyof T & string, ...(keyof T & string)[]];

/** The domain set up for sending and receiving mail */
export const MAIL_DOMAIN = "@peyyala.com";
