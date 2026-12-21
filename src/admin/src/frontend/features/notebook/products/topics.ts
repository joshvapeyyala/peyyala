// A product's topics, as the pages show them, and how a section can look
import type { Result } from "../learn/states";
import type { Group, Stands } from "./groups";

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
/** A question as Questions lists it. id: its topic's, then its own, as topic/id. */
export type QuestionLine = Named & { oneLine: string | null; state: Result; gaps: number; answer: string | null; asker: string | null; topic: Named };
export type Topic = Named & Stands & { categoryId: string; oneLine: string | null; sections: Section[]; questions: Question[] };
export type Category = Group<Topic>;
