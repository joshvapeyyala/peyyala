// A plan, as its pages show it, and the words for where it stands
import type { Tone } from "../../../components/ui/pill";

export const PLAN_STATUS = {
  planned: { name: "Planned", tone: "info" },
  live: { name: "Live", tone: "good" },
} satisfies Record<string, { name: string; tone: Tone }>;
export const statusOf = (live: boolean) => PLAN_STATUS[live ? "live" : "planned"];

export type Plan = {
  id: string;
  /** In its address */
  slug: string;
  name: string;
  live: boolean;
  /** A site or product */
  for: string | null;
  /** The product's, or a puzzle piece */
  emoji: string;
  users: string | null;
  url: string | null;
  repo: string | null;
  about: string | null;
  not: string | null;
};

/** A link someone wrote without https:// still opens */
export const linkOf = (address: string) => (/^https?:\/\//.test(address) ? address : `https://${address}`);
