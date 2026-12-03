// The fixed choice lists the admin draws its controls from. Each list is
// written once; chips, menus, filters and checks all read it.
import type { AvailabilityId, Conversation, StatusId, Tone, TopicId, Via } from "./types";
import type { IconName } from "./components/icon";

/** Availability. "text" is the default wording; Settings lets you change it before saving. */
export const AVAILABILITY: { id: AvailabilityId; label: string; hint: string; color: string; tone: Tone; text: string }[] = [
  { id: "open", label: "Available", hint: "Taking new projects and roles", color: "#1E7B4C", tone: "success", text: "Available for projects & roles" },
  { id: "limited", label: "Limited", hint: "Busy, but open to small jobs", color: "#D99412", tone: "warning", text: "Booked until February · open to small jobs" },
  { id: "busy", label: "Not available", hint: "Not taking new work", color: "#A3A7B8", tone: "subtle", text: "Not taking new work right now" },
];
export const availabilityById = (id: AvailabilityId) => AVAILABILITY.find((a) => a.id === id)!;
export const AVAILABILITY_MAX = 60;

/** Where a conversation stands; changed in the inbox's side panel */
export const STATUSES: { id: StatusId; label: string; tone: Tone }[] = [
  { id: "new", label: "New", tone: "brand" },
  { id: "replied", label: "Replied", tone: "subtle" },
  { id: "talks", label: "In talks", tone: "interview" },
  { id: "won", label: "Won", tone: "success" },
  { id: "closed", label: "Closed", tone: "danger" },
];
export const statusById = (id: StatusId) => STATUSES.find((s) => s.id === id)!;

/** What a visitor picks in the contact form ("What do you need?") */
export const TOPICS: Record<TopicId, { label: string; tone: Tone }> = {
  app: { label: "New app", tone: "brand" },
  fix: { label: "Fix an app", tone: "warning" },
  hiring: { label: "Hiring", tone: "interview" },
  hi: { label: "Just saying hi", tone: "subtle" },
};
/** Emails carry no topic */
export const topicOf = (topic: TopicId | null) => (topic ? TOPICS[topic] : { label: "Email", tone: "subtle" as Tone });

/** How a conversation started */
export const VIA: Record<Via, { label: string; icon: IconName }> = {
  form: { label: "Contact form", icon: "form" },
  email: { label: "Email", icon: "mail" },
};

export type FolderId = "all" | "unread" | "starred" | "archived" | "spam";
/** Inbox folders (the tabs above the list). Spam never shows in the others. */
export const FOLDERS: { id: FolderId; label: string; test: (c: Conversation) => boolean; empty: string }[] = [
  { id: "all", label: "All", test: (c) => !c.archived && !c.spam, empty: "Nothing here." },
  { id: "unread", label: "Unread", test: (c) => !c.archived && !c.spam && !!c.unread, empty: "You're all caught up." },
  { id: "starred", label: "Starred", test: (c) => !c.spam && !!c.starred, empty: "Nothing starred." },
  { id: "archived", label: "Archived", test: (c) => !!c.archived && !c.spam, empty: "Nothing archived." },
  { id: "spam", label: "Spam", test: (c) => !!c.spam, empty: "No spam. Nice." },
];

/** File-type badge colours */
export const FILE_TYPES: Record<string, string> = {
  pdf: "#B3261E", png: "#5B32B4", jpg: "#5B32B4", doc: "#275DF5", docx: "#275DF5", xls: "#1E7B4C", xlsx: "#1E7B4C", zip: "#8A5A00",
};

/** Avatar colours for new people, in order */
export const AVATAR_COLORS = ["#275DF5", "#0E7490", "#1E7B4C", "#5B32B4", "#E8590C"];

/** The domain set up for sending and receiving mail */
export const MAIL_DOMAIN = "@peyyala.com";
