// How the admin draws the shared choice lists (src/shared/lists/choices.ts):
// colours, tones and icons. The ids and wording come from the shared lists.
import * as choices from "@/shared/lists/choices";
import type { AvailabilityId, Conversation, StatusId, Tone, TopicId, Via } from "./types";
import type { IconName } from "./components/icon";

/** Where the public site runs: its own app, apart from the admin */
export const SITE_ADDRESS = process.env.NODE_ENV === "development" ? "http://localhost:3000" : "https://peyyala.com";

/** Each id of a shared list with its shared wording and its look here */
const withLook = <Id extends string, Shared, Look>(list: Record<Id, Shared>, looks: Record<Id, Look>) =>
  choices.idsOf(list).map((id) => ({ id: id as Id, ...list[id as Id], ...looks[id as Id] }));

/** Availability. "text" is the default wording; Settings lets you change it before saving. */
export const AVAILABILITY = withLook<AvailabilityId, { label: string; hint: string; text: string }, { color: string; tone: Tone }>(choices.AVAILABILITY, {
  open: { color: "#1E7B4C", tone: "success" },
  limited: { color: "#D99412", tone: "warning" },
  busy: { color: "#A3A7B8", tone: "subtle" },
});
export const availabilityById = (id: AvailabilityId) => AVAILABILITY.find((a) => a.id === id)!;
export const AVAILABILITY_MAX = choices.AVAILABILITY_MAX;

/** Where a conversation stands; changed in the inbox's side panel */
export const STATUSES = withLook<StatusId, { label: string }, { tone: Tone }>(choices.STATUSES, {
  new: { tone: "brand" },
  replied: { tone: "subtle" },
  talks: { tone: "interview" },
  won: { tone: "success" },
  closed: { tone: "danger" },
});
export const statusById = (id: StatusId) => STATUSES.find((s) => s.id === id)!;

/** What a visitor picks in the contact form ("What do you need?") */
const TOPIC_TONES: Record<TopicId, Tone> = { app: "brand", fix: "warning", hiring: "interview", hi: "subtle" };
export const TOPICS = Object.fromEntries(
  choices.idsOf(choices.TOPICS).map((id) => [id, { label: choices.TOPICS[id].label, tone: TOPIC_TONES[id] }]),
) as Record<TopicId, { label: string; tone: Tone }>;
/** Emails carry no topic */
export const topicOf = (topic: TopicId | null) => (topic ? TOPICS[topic] : { label: "Email", tone: "subtle" as Tone });

/** How a conversation started */
const VIA_ICONS: Record<Via, IconName> = { form: "form", email: "mail" };
export const VIA = Object.fromEntries(
  choices.idsOf(choices.VIA).map((id) => [id, { label: choices.VIA[id].label, icon: VIA_ICONS[id] }]),
) as Record<Via, { label: string; icon: IconName }>;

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

export const MAIL_DOMAIN = choices.MAIL_DOMAIN;
