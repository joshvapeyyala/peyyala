// The rules about a product's guide: what it starts with, and what's still to
// write. No database here.
import type { ProductActor, ProductGroup, ProductGuide, ProductService, ProductTopic, ProductWorkflow } from "@peyyala/db/peyyala/schema/index";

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
const SERVICE_GROUPS: ProductGroup[] = [
  { id: "domains", name: "Domains", hint: "its addresses, and who answers for them" },
  { id: "mail", name: "Email", hint: "sending, receiving, and proving it's really from it" },
  { id: "aws", name: "AWS", hint: "servers, files and backups on AWS" },
  { id: "outside", name: "Outside AWS", hint: "hosting, databases and sign-in elsewhere" },
  { id: "server", name: "On shared-1", hint: "its place on the shared Lightsail server" },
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
  serviceGroups: guide.serviceGroups ?? SERVICE_GROUPS,
  services: guide.services ?? [],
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

export const questionGaps = ({ answer }: { answer: string | null }) => gapsIn(answer);

export function workflowGaps({ oneLine, start, end, steps, fails }: ProductWorkflow) {
  const texts = [oneLine, start, end, ...fails, ...steps.flatMap(({ does, how, fails }) => [does, how, ...fails])];
  return sum(texts.map(gapsIn));
}

/** "To find out" counts as one, and so does each thing [in square brackets] */
export const serviceGaps = ({ state, text }: ProductService) => (state === "fill" ? 1 : 0) + gapsIn(text);

/** Where something stands: nothing in it yet, still has gaps, or done */
export const stateOf = (gaps: number, empty: boolean) => (empty ? "empty" : gaps ? "gaps" : "written") satisfies string as "empty" | "gaps" | "written";
