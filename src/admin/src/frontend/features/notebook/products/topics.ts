// A product's topics, as the pages show them, and how a section can look
import type { Tone } from "../../../components/ui/pill";
import { plural } from "../../../lib/format";
import type { Result } from "../learn/states";

/** What a deleted one is hidden by until the page is loaded again (data-item). Its
 *  own id isn't enough: two products can both have a topic called price. */
export const itemOf = (product: string, ...ids: string[]) => [product, ...ids].join("/");

/** hint: how you type it */
export const LOOK = {
  words: { name: "Text", hint: "Leave an empty line between paragraphs." },
  steps: { name: "Numbered steps", hint: "One step per line." },
  list: { name: "Bullet list", hint: "One item per line." },
  terms: { name: "Name: meaning", hint: "One per line, as Name: meaning." },
};
export type Look = keyof typeof LOOK;

export type Section = { id: string; title: string; look: Look; text: string };
export type Question = { id: string; asker: string | null; question: string; answer: string | null; knew: boolean | null; result: Result };
export type Named = { id: string; name: string };
export type Topic = {
  id: string;
  categoryId: string;
  name: string;
  oneLine: string | null;
  sections: Section[];
  questions: Question[];
  /** How much is still [in square brackets], or empty */
  gaps: number;
  state: "empty" | "gaps" | "written";
};
export type Category = Named & { hint: string | null; topics: Topic[]; /** Topics that are written */ done: number };

export function stateOf({ state, gaps }: Pick<Topic, "state" | "gaps">): { name: string; tone: Tone } {
  if (state === "empty") return { name: "Not started", tone: "plain" };
  return state === "gaps" ? { name: `${plural(gaps, "gap")} to fill in`, tone: "warn" } : { name: "Written", tone: "good" };
}
