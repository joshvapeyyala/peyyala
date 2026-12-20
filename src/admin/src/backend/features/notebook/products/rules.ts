// The rules about a product's guide: what it starts with, and what's still to
// write. No database here.
import type { ProductActor, ProductGroup, ProductGuide, ProductTopic, ProductWorkflow } from "@peyyala/db/peyyala/schema/index";

const CATEGORIES: ProductGroup[] = [
  { id: "basics", name: "Basics", hint: "what it is, who it's for, starting, their data" },
  { id: "features", name: "Features", hint: "what it does, one thing at a time" },
  { id: "business", name: "Business", hint: "price, customers, competition" },
  { id: "tech", name: "Tech", hint: "how it's built; what it runs on is in Stack" },
];
const WORKFLOW_GROUPS: ProductGroup[] = [{ id: "accounts", name: "Accounts", hint: "signing up, logging in, and who can do what" }];
const ACTORS: ProductActor[] = [
  { id: "person", name: "Person" },
  { id: "app", name: "App" },
  { id: "server", name: "Server" },
  { id: "email", name: "Email" },
  { id: "outside", name: "Outside service" },
];
const ASKERS: ProductGroup[] = [
  { id: "user", name: "Customers & users", hint: "people who'd use it or pay for it" },
  { id: "board", name: "Boards & investors", hint: "people deciding whether to back it" },
  { id: "dev", name: "Developers", hint: "people asking how it's built and run" },
];

/** A guide with nothing left out */
export const fullGuide = (guide: ProductGuide) => ({
  ...guide,
  category: guide.category ?? null,
  audience: guide.audience ?? null,
  address: guide.address ?? null,
  url: guide.url ?? null,
  later: guide.later ?? null,
  tools: guide.tools ?? [],
  say: guide.say ?? null,
  checks: guide.checks ?? [],
  categories: guide.categories ?? CATEGORIES,
  topics: guide.topics ?? [],
  askers: guide.askers ?? ASKERS,
  workflowGroups: guide.workflowGroups ?? WORKFLOW_GROUPS,
  workflows: guide.workflows ?? [],
  actors: guide.actors ?? ACTORS,
});
export type FullGuide = ReturnType<typeof fullGuide>;

/** The name as part of an address: "My App" is my-app */
export const slugOf = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-|-$/g, "");

/** What isn't known yet is written [in square brackets] */
const gapsIn = (text: string | null) => text?.match(/\[[^\]]+\]/g)?.length ?? 0;

const sum = (counts: number[]) => counts.reduce((total, count) => total + count, 0);

export function topicGaps({ sections, questions }: Pick<ProductTopic, "sections" | "questions">) {
  // An empty section is a gap too
  return sum([...sections.map(({ text }) => (text ? gapsIn(text) : 1)), ...questions.map(({ answer }) => gapsIn(answer))]);
}

export function workflowGaps({ oneLine, start, end, steps, fails }: ProductWorkflow) {
  const texts = [oneLine, start, end, ...fails, ...steps.flatMap(({ does, how, fails }) => [does, how, ...fails])];
  return sum(texts.map(gapsIn));
}

/** Where something stands: nothing in it yet, still has gaps, or done */
export const stateOf = (gaps: number, empty: boolean) => (empty ? "empty" : gaps ? "gaps" : "written") satisfies string as "empty" | "gaps" | "written";
