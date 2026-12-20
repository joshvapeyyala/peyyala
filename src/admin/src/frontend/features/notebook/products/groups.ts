// The groups a product's guide is sorted into: Topics' categories and
// Workflows' groups. They work the same way; what differs is here.
import type { CategoryCard } from "../components/category-cards";
import { plural } from "../../../lib/format";
import { categoryHref, topicHref, topicsHref, workflowGroupHref, workflowHref, workflowsHref } from "./links";
import { itemOf, type Named } from "./topics";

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
    states: { written: "Written", empty: "Not started" },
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
    states: { written: "Explained", empty: "No steps yet" },
    partHref: workflowsHref,
    groupHref: workflowGroupHref,
    itemHref: workflowHref,
  },
};
export type GroupKind = keyof typeof GROUP_KINDS;

/** Where an item stands: nothing in it yet, still has gaps, or done */
export type Stands = { state: keyof typeof TONES; gaps: number };
export type Item = Named & Stands & { oneLine: string | null };
export type Group<T extends Item = Item> = Named & { hint: string | null; items: T[]; /** How many are done */ done: number };

export function stateOf(kind: GroupKind, { state, gaps }: Stands) {
  const { states } = GROUP_KINDS[kind];
  return { name: state === "gaps" ? `${plural(gaps, "gap")} to fill in` : states[state], tone: TONES[state] };
}

/** The cards on Topics and Workflows: each group, with its items */
export function toCards(kind: GroupKind, product: { id: string; slug: string }, groups: Group[]): CategoryCard[] {
  const { groupHref, itemHref, states } = GROUP_KINDS[kind];
  return groups.map(({ id, name, hint, items, done }) => ({
    id: itemOf(product.id, id),
    name,
    hint,
    href: groupHref(product.slug, id),
    done,
    topics: items.map((item) => ({
      id: itemOf(product.id, item.id),
      name: item.name,
      href: itemHref(product.slug, item.id),
      state: stateOf(kind, item),
      text: item.gaps ? plural(item.gaps, "gap") : item.state === "empty" ? states.empty.toLowerCase() : "",
      needsYou: item.gaps > 0,
    })),
  }));
}
