// The groups a product's guide is sorted into: Topics' categories, Workflows'
// groups, Stack's groups and who asks Questions. They work the same way; what differs is here.
import type { Tone } from "../../../components/ui/pill";
import type { CategoryCard } from "../components/category-cards";
import { plural } from "../../../lib/format";
import { askerHref, categoryHref, questionHref, questionsHref, serviceGroupHref, serviceHref, stackHref, topicHref, topicsHref, workflowGroupHref, workflowHref, workflowsHref } from "./links";
import { RESULT } from "../learn/states";
import { SERVICE_STATE, serviceLook, type Service } from "./stack";
import { itemOf, type Named, type QuestionLine } from "./topics";

const TONES = { empty: "plain", gaps: "warn", written: "good" } as const;

export const GROUP_KINDS = {
  categories: {
    part: "Topics",
    one: "category",
    many: "categories",
    item: "topic",
    items: "topics",
    example: "e.g. Features",
    hintExample: "e.g. What it does, one thing at a time",
    first: "Basics",
    done: "written",
    partHref: topicsHref,
    groupHref: categoryHref,
    itemHref: topicHref,
  },
  workflowGroups: {
    part: "Workflows",
    one: "group",
    many: "groups",
    item: "workflow",
    items: "workflows",
    example: "e.g. Accounts",
    hintExample: "e.g. Signing up, logging in, and who can do what",
    first: "Accounts",
    done: "explained",
    partHref: workflowsHref,
    groupHref: workflowGroupHref,
    itemHref: workflowHref,
  },
  serviceGroups: {
    part: "Stack",
    one: "group",
    many: "groups",
    item: "service",
    items: "services",
    example: "e.g. Email",
    hintExample: "e.g. Sending, receiving, and proving it's really from it",
    first: "Email",
    done: "in use",
    partHref: stackHref,
    groupHref: serviceGroupHref,
    itemHref: serviceHref,
  },
  askers: {
    part: "Questions",
    one: "group",
    many: "groups",
    item: "question",
    items: "questions",
    example: "e.g. Clinic owners",
    hintExample: "e.g. People who'd pay for it",
    first: "Customers",
    done: "you can answer",
    partHref: questionsHref,
    groupHref: askerHref,
    itemHref: questionHref,
  },
};

function questionLook({ state, gaps, answer, topic }: QuestionLine) {
  const { name, tone } = RESULT[state];
  return { name, tone, text: gaps ? plural(gaps, "gap") : answer ? topic.name : "no answer", needsYou: Boolean(gaps || !answer) };
}
export type GroupKind = keyof typeof GROUP_KINDS;

/** What the dots on a part's cards mean */
export const keyOf = (kind: "categories" | "workflowGroups" | "serviceGroups"): { name: string; tone: Tone }[] =>
  kind === "serviceGroups"
    ? Object.values(SERVICE_STATE)
    : [
        { name: STATES[kind].written, tone: TONES.written },
        { name: "Gaps to fill in", tone: TONES.gaps },
        { name: STATES[kind].empty, tone: TONES.empty },
      ];

/** What a topic or workflow is called when it's done, or has nothing in it */
const STATES = {
  categories: { written: "Written", empty: "Not started" },
  workflowGroups: { written: "Explained", empty: "No steps yet" },
};

/** Where a topic or workflow stands: nothing in it yet, still has gaps, or done */
export type Stands = { state: keyof typeof TONES; gaps: number };
export type Item = Named & { oneLine: string | null; state: string; gaps: number };
export type Group<T extends Item = Item> = Named & { hint: string | null; items: T[]; /** How many are done */ done: number };

export function stateOf(kind: keyof typeof STATES, { state, gaps }: Stands) {
  return { name: state === "gaps" ? `${plural(gaps, "gap")} to fill in` : STATES[kind][state], tone: TONES[state] };
}

function guideLook(kind: keyof typeof STATES, item: Stands) {
  const { state, gaps } = item;
  return { ...stateOf(kind, item), text: gaps ? plural(gaps, "gap") : state === "empty" ? STATES[kind].empty.toLowerCase() : "", needsYou: gaps > 0 };
}

/** How an item shows in a list: its pill, the words at the end of its line, and whether that needs you */
type Look = { name: string; tone: Tone; text: string; needsYou: boolean };
const LOOK_OF: Record<GroupKind, (item: Item) => Look> = {
  categories: (item) => guideLook("categories", item as Item & Stands),
  workflowGroups: (item) => guideLook("workflowGroups", item as Item & Stands),
  serviceGroups: (item) => serviceLook(item as unknown as Service),
  askers: (item) => questionLook(item as QuestionLine),
};
export const lookOf = (kind: GroupKind, item: Item) => LOOK_OF[kind](item);

/** The cards on Topics and Workflows: each group, with its items */
export function toCards(kind: GroupKind, product: { id: string; slug: string }, groups: Group[]): CategoryCard[] {
  const { groupHref, itemHref } = GROUP_KINDS[kind];
  return groups.map(({ id, name, hint, items, done }) => ({
    id: itemOf(product.id, id),
    name,
    hint,
    href: groupHref(product.slug, id),
    done,
    topics: items.map((item) => {
      const { name, tone, text, needsYou } = lookOf(kind, item);
      return { id: itemOf(product.id, item.id), name: item.name, href: itemHref(product.slug, item.id), state: { name, tone }, text, needsYou };
    }),
  }));
}
