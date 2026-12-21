// Where a to-do can stand and how urgent it can be, in words
import type { Tone } from "../../../components/ui/pill";

export const STATUS = {
  progress: { name: "In progress", tone: "info", about: "What you've started. Finish these first." },
  todo: { name: "Not started", tone: "plain", about: "Ready to start, in your order." },
  waiting: { name: "Waiting", tone: "warn", about: "Can't start yet: they need something else first, or a start date." },
  snoozed: { name: "Snoozed", tone: "plain", about: "Put aside until a date. They come back on their own." },
  done: { name: "Done", tone: "good", about: "Finished, newest first." },
} satisfies Record<string, { name: string; tone: Tone; about: string }>;

export type Status = keyof typeof STATUS;
export const statuses = Object.keys(STATUS) as Status[];
export const isStatus = (text: string): text is Status => Object.hasOwn(STATUS, text);

export const URGENCY = {
  urgent: { name: "Urgent", tone: "bad" },
  soon: { name: "Soon", tone: "warn" },
  whenever: { name: "When you can", tone: "plain" },
} satisfies Record<string, { name: string; tone: Tone }>;
export type Urgency = keyof typeof URGENCY;
