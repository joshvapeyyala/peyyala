// The shapes the admin works with. The database (docs/plans/admin/02-data.md)
// stores the same fields, so the screens don't change when mock data goes.
import type { TemplateId } from "@/shared/templates";

export type Tone = "brand" | "subtle" | "success" | "warning" | "interview" | "danger";

export type AvailabilityId = "open" | "limited" | "busy";
export type Availability = { id: AvailabilityId; text: string };

export type StatusId = "new" | "replied" | "talks" | "won" | "closed";
export type TopicId = "app" | "fix" | "hiring" | "hi";
export type Via = "form" | "email";

export type Attachment = { name: string; size: string };

export type Message = {
  from: "them" | "me";
  /** Day label shown above this message ("Today", "28 Nov"); only when the day changes */
  day?: string;
  time: string;
  text: string;
  /** What the contact form sent (drawn as a form card) */
  form?: boolean;
  /** How this message arrived, when it differs from how the conversation started */
  via?: Via;
  atts?: Attachment[];
  /** Quoted text of an email, folded away */
  quoted?: string;
  /** Delivery of my messages */
  status?: "delivered" | "bounced";
  bounce?: string;
};

/** One conversation = one subject (an email thread) */
export type Conversation = {
  id: string;
  via: Via;
  subject: string;
  name: string;
  email: string;
  color: string;
  topic: TopicId | null;
  status: StatusId;
  firstSeen: string;
  note: string;
  msgs: Message[];
  unread?: boolean;
  starred?: boolean;
  archived?: boolean;
  spam?: boolean;
  // Only the contact form sends these
  template?: string;
  page?: string;
  location?: string;
  /** Browser time zone, e.g. "Asia/Kolkata" */
  tz?: string;
  source?: string;
  device?: string;
  timeline?: string;
  /** Emails only: minutes from UTC, from the Date header (+0530 = 330) */
  offset?: number;
};

/** The email settings: what the site shows, and what replies are sent from */
export type MailSettings = {
  /** Shown on the site and used as Reply-To. Any address. */
  address: string;
  /** Always on peyyala.com (the domain set up for sending) */
  sendAddress: string;
  name: string;
  /** Earlier peyyala.com addresses that still deliver to the Inbox */
  oldAddresses: string[];
};

export type AdminSettings = {
  availability: Availability;
  mail: MailSettings;
  liveTemplate: TemplateId;
};
