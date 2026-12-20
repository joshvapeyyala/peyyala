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
import { fullGuide, gapsOf } from "./rules";

/** Every product once per request, however many parts of the page ask */
const loadProducts = cache(async () => {
  await requireAdmin();
  const rows = await db().select().from(products).orderBy(asc(products.position), asc(products.createdAt));
  const today = dayToday();
  return rows.map(({ id, slug, name, emoji, status, oneLine, guide }) => {
    const { categories, topics, askers, category, audience, address, url, later, tools, say, checks } = fullGuide(guide);
    const all = topics.map((topic) => {
      const gaps = gapsOf(topic);
      const state: "empty" | "gaps" | "written" = !topic.sections.length ? "empty" : gaps ? "gaps" : "written";
      return { ...topic, gaps, state, questions: topic.questions.map((question) => ({ ...question, result: resultOf(question, today) })) };
    });
    return {
      product: { id, slug, name, emoji, status, oneLine, category, audience, address, url, later, tools, say, checks },
      categories: categories.map((category) => {
        const own = all.filter(({ categoryId }) => categoryId === category.id);
        return { ...category, topics: own, done: own.filter(({ state }) => state === "written").length };
      }),
      askers,
    };
  });
});

type Loaded = Awaited<ReturnType<typeof loadProducts>>[number];

const findProduct = async (slug: string) => (await loadProducts()).find(({ product }) => product.slug === slug);
const topicsOf = ({ categories }: Loaded) => categories.flatMap(({ topics }) => topics);
const namesOf = (list: { id: string; name: string }[]) => list.map(({ id, name }) => ({ id, name }));

function topicCounts(found: Loaded) {
  const topics = topicsOf(found);
  return {
    all: topics.length,
    written: topics.filter(({ state }) => state === "written").length,
    gaps: topics.reduce((sum, { gaps }) => sum + gaps, 0),
    questions: topics.reduce((sum, { questions }) => sum + questions.length, 0),
  };
}

export const getProducts = async () => (await loadProducts()).map(({ product }) => product);

/** A product, and what its side list shows */
export async function getProduct(slug: string) {
  const found = await findProduct(slug);
  return found && { product: found.product, categories: found.categories.map(({ id, name, topics }) => ({ id, name, count: topics.length })) };
}

export async function getProductOverview(slug: string) {
  const all = await loadProducts();
  const index = all.findIndex(({ product }) => product.slug === slug);
  if (index < 0) return;
  const { product } = all[index];
  const { previous, next } = beside(all, index);
  return { product, topics: topicCounts(all[index]), note: await getNote(`product/${product.id}`), previous: previous?.product, next: next?.product };
}

export async function getProductTopics(slug: string) {
  const found = await findProduct(slug);
  return found && { product: found.product, categories: found.categories, counts: topicCounts(found) };
}

export async function getProductCategory(slug: string, id: string) {
  const found = await findProduct(slug);
  const index = found?.categories.findIndex((category) => category.id === id) ?? -1;
  if (!found || index < 0) return;
  return { product: found.product, category: found.categories[index], choices: namesOf(found.categories), ...beside(namesOf(found.categories), index) };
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

/** For the Sections page */
export async function getProductCounts() {
  const all = await loadProducts();
  const counts = all.map(topicCounts);
  return [
    { count: all.length, label: "products" },
    { count: all.filter(({ product }) => product.status === "live").length, label: "live" },
    { count: counts.reduce((sum, { all }) => sum + all, 0), label: "topics" },
    { count: counts.reduce((sum, { questions }) => sum + questions, 0), label: "questions" },
  ];
}
