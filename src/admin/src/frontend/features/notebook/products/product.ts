// A product, as its pages show it, and the words for where it stands
import type { Tone } from "../../../components/ui/pill";

export const STATUS = {
  live: { name: "Live", tone: "good" },
  built: { name: "Built", tone: "info" },
  building: { name: "In development", tone: "warn" },
  idea: { name: "Idea", tone: "plain" },
} satisfies Record<string, { name: string; tone: Tone }>;
export type Status = keyof typeof STATUS;

export const AUDIENCE = { businesses: "Businesses", people: "People" };
export type Audience = keyof typeof AUDIENCE;

export type Product = {
  id: string;
  /** In its address */
  slug: string;
  name: string;
  emoji: string;
  status: Status;
  oneLine: string | null;
  category: string | null;
  audience: Audience | null;
  address: string | null;
  url: string | null;
  /** A move that's planned */
  later: string | null;
  tools: string[];
  say: string | null;
  /** Facts to check before you say them */
  checks: string[];
};
