// Where things in Learn are
import type { NavGroup } from "../../../components/frame/nav";
import { entryHref } from "../work/links";
import type { RoundId } from "./rounds";

export const TOPICS_PAGE = "/notebook/learn/topics";
export const PRACTICE_PAGE = "/notebook/learn/practice";

export const topicHref = (id: string) => `${TOPICS_PAGE}/${id}`;
export const categoryHref = (id: string) => `${TOPICS_PAGE}/category/${id}`;

export const practiceHref = (categoryId: string) => `${PRACTICE_PAGE}/category/${categoryId}`;

/** Narrows a round to one topic, category or log entry */
export type Only = { topic?: string; category?: string; entry?: string };
export const roundHref = (round: RoundId, only: Only = {}) => [`${PRACTICE_PAGE}/round/${round}`, new URLSearchParams(only).toString()].filter(Boolean).join("?");

/** What a question comes from: its topic, or the log entry itself */
export type Source = { kind: "question" | "entry"; from: { id: string; name: string } };
export const sourceHref = ({ kind, from }: Source) => (kind === "question" ? topicHref(from.id) : entryHref(from.id));
/** The question already names the log entry */
export const sourceName = ({ kind, from }: Source) => (kind === "question" ? from.name : "Your decision");

/** Learn's groups in the side list */
export const learnGroups = ({ categories }: { categories: { id: string; name: string; topics: number; questions: number }[] }): Record<string, NavGroup[]> => ({
  [TOPICS_PAGE]: categories.map(({ id, name, topics }) => ({ name, href: categoryHref(id), count: topics })),
  [PRACTICE_PAGE]: categories.map(({ id, name, questions }) => ({ name, href: practiceHref(id), count: questions })),
});
