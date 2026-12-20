// What the Products pages show: every product, and one product's guide
import "server-only";
import { products } from "@peyyala/db/peyyala/schema/index";
import { asc } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/session";
import { today as dayToday } from "@/backend/lib/today";
import { beside } from "../learn/data";
import { resultOf } from "../learn/rules";
import { getNote } from "../notes/data";
import { fullGuide, stateOf, topicGaps, workflowGaps } from "./rules";

type Group = { id: string; name: string; hint: string | null };
type Stands = { state: "empty" | "gaps" | "written" };

/** Each group, with its items and how many of them are done */
const sorted = <T extends Stands>(groups: Group[], items: T[], groupOf: (item: T) => string) =>
  groups.map((group) => {
    const own = items.filter((item) => groupOf(item) === group.id);
    return { ...group, items: own, done: own.filter(({ state }) => state === "written").length };
  });

/** Every product once per request, however many parts of the page ask */
const loadProducts = cache(async () => {
  await requireAdmin();
  const rows = await db().select().from(products).orderBy(asc(products.position), asc(products.createdAt));
  const today = dayToday();
  return rows.map(({ id, slug, name, emoji, status, oneLine, guide }) => {
    const { categories, topics, askers, workflowGroups, workflows, actors, category, audience, address, url, later, tools, say, checks } = fullGuide(guide);
    const topicsNow = topics.map((topic) => {
      const gaps = topicGaps(topic);
      return { ...topic, gaps, state: stateOf(gaps, !topic.sections.length), questions: topic.questions.map((question) => ({ ...question, result: resultOf(question, today) })) };
    });
    const workflowsNow = workflows.map((workflow) => {
      const gaps = workflowGaps(workflow);
      return { ...workflow, gaps, state: stateOf(gaps, !workflow.steps.length) };
    });
    return {
      product: { id, slug, name, emoji, status, oneLine, category, audience, address, url, later, tools, say, checks },
      categories: sorted(categories, topicsNow, ({ categoryId }) => categoryId),
      workflowGroups: sorted(workflowGroups, workflowsNow, ({ groupId }) => groupId),
      askers,
      actors,
    };
  });
});

type Loaded = Awaited<ReturnType<typeof loadProducts>>[number];
type Part = "categories" | "workflowGroups";

const findProduct = async (slug: string) => (await loadProducts()).find(({ product }) => product.slug === slug);
const topicsOf = (found: Loaded) => found.categories.flatMap(({ items }) => items);
const workflowsOf = (found: Loaded) => found.workflowGroups.flatMap(({ items }) => items);
const namesOf = (list: { id: string; name: string }[]) => list.map(({ id, name }) => ({ id, name }));

/** How far a part of the guide has got */
function countsOf(items: { state: string; gaps: number }[]) {
  return { all: items.length, written: items.filter(({ state }) => state === "written").length, gaps: items.reduce((sum, { gaps }) => sum + gaps, 0) };
}
const topicCounts = (found: Loaded) => {
  const topics = topicsOf(found);
  return { ...countsOf(topics), questions: topics.reduce((sum, { questions }) => sum + questions.length, 0) };
};
const workflowCounts = (found: Loaded) => {
  const workflows = workflowsOf(found);
  return { ...countsOf(workflows), steps: workflows.reduce((sum, { steps }) => sum + steps.length, 0) };
};

export const getProducts = async () => (await loadProducts()).map(({ product }) => product);

/** A product, and what its side list shows */
export async function getProduct(slug: string) {
  const found = await findProduct(slug);
  const groups = (part: Part) => found![part].map(({ id, name, items }) => ({ id, name, count: items.length }));
  return found && { product: found.product, categories: groups("categories"), workflowGroups: groups("workflowGroups") };
}

export async function getProductOverview(slug: string) {
  const all = await loadProducts();
  const index = all.findIndex(({ product }) => product.slug === slug);
  if (index < 0) return;
  const { product } = all[index];
  const { previous, next } = beside(all, index);
  return { product, topics: topicCounts(all[index]), workflows: workflowCounts(all[index]), note: await getNote(`product/${product.id}`), previous: previous?.product, next: next?.product };
}

export async function getProductTopics(slug: string) {
  const found = await findProduct(slug);
  return found && { product: found.product, categories: found.categories, counts: topicCounts(found) };
}

export async function getProductWorkflows(slug: string) {
  const found = await findProduct(slug);
  return found && { product: found.product, groups: found.workflowGroups, counts: workflowCounts(found) };
}

/** A category of topics, or a group of workflows */
export async function getProductGroup(slug: string, part: Part, id: string) {
  const found = await findProduct(slug);
  const groups = found?.[part] ?? [];
  const index = groups.findIndex((group) => group.id === id);
  if (!found || index < 0) return;
  return { product: found.product, group: groups[index], choices: namesOf(groups), ...beside(namesOf(groups), index) };
}

export async function getProductTopic(slug: string, id: string) {
  const found = await findProduct(slug);
  if (!found) return;
  const topics = topicsOf(found);
  const index = topics.findIndex((topic) => topic.id === id);
  if (index < 0) return;
  const { product, categories, askers } = found;
  const topic = topics[index];
  return {
    product,
    topic,
    category: namesOf(categories).find((category) => category.id === topic.categoryId)!,
    note: await getNote(`product/${product.id}/topic/${id}`),
    choices: { categories: namesOf(categories), askers: namesOf(askers) },
    ...beside(namesOf(topics), index),
  };
}

export async function getProductWorkflow(slug: string, id: string) {
  const found = await findProduct(slug);
  if (!found) return;
  const workflows = workflowsOf(found);
  const index = workflows.findIndex((workflow) => workflow.id === id);
  if (index < 0) return;
  const { product, workflowGroups, categories, actors } = found;
  const workflow = workflows[index];
  return {
    product,
    workflow,
    group: namesOf(workflowGroups).find((group) => group.id === workflow.groupId)!,
    actors,
    /** Its related topics, by name */
    topics: topicsOf(found).filter((topic) => workflow.topics.includes(topic.id)).map(({ id, name }) => ({ id, name })),
    note: await getNote(`product/${product.id}/workflow/${id}`),
    choices: { groups: namesOf(workflowGroups), topics: categories.map(({ name, items }) => ({ name, options: namesOf(items) })).filter(({ options }) => options.length) },
    ...beside(namesOf(workflows), index),
  };
}

/** For the Sections page */
export async function getProductCounts() {
  const all = await loadProducts();
  const total = (count: (found: Loaded) => number) => all.reduce((sum, found) => sum + count(found), 0);
  return [
    { count: all.length, label: "products" },
    { count: all.filter(({ product }) => product.status === "live").length, label: "live" },
    { count: total((found) => topicsOf(found).length), label: "topics" },
    { count: total((found) => workflowsOf(found).length), label: "workflows" },
  ];
}
