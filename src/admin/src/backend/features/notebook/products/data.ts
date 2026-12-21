// What the Products pages show: every product, and one product's guide
import "server-only";
import { products, todos } from "@peyyala/db/peyyala/schema/index";
import { asc } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/session";
import { today as dayToday } from "@/backend/lib/today";
import { beside } from "../learn/data";
import { resultOf } from "../learn/rules";
import { getNote } from "../notes/data";
import { fullGuide, questionGaps, serviceGaps, stateOf, topicGaps, workflowGaps } from "./rules";

type Group = { id: string; name: string; hint: string | null };
type Stands = { state: string };

const written = ({ state }: Stands) => state === "written";

/** Each group, with its items and how many of them are done */
const sorted = <T extends Stands>(groups: Group[], items: T[], groupOf: (item: T) => string, isDone: (item: T) => boolean = written) =>
  groups.map((group) => {
    const own = items.filter((item) => groupOf(item) === group.id);
    return { ...group, items: own, done: own.filter(isDone).length };
  });

/** Every topic's questions, as one list. A question's id is its topic's, then its own. */
const questionsOf = <T extends { id: string; name: string; questions: { id: string; asker: string | null; question: string; answer: string | null; knew: boolean | null; result: ReturnType<typeof resultOf> }[] }>(topics: T[]) =>
  topics.flatMap((topic) =>
    topic.questions.map((question) => ({
      ...question,
      id: `${topic.id}/${question.id}`,
      ownId: question.id,
      name: question.question,
      oneLine: question.answer && question.answer.replace(/[[\]]/g, "").slice(0, 140),
      state: question.result,
      gaps: questionGaps(question),
      topic: { id: topic.id, name: topic.name },
    })),
  );

/** Every product once per request, however many parts of the page ask */
const loadProducts = cache(async () => {
  await requireAdmin();
  const [rows, todoRows] = await Promise.all([
    db().select().from(products).orderBy(asc(products.position), asc(products.createdAt)),
    db().select({ id: todos.id, no: todos.no, title: todos.title, state: todos.state }).from(todos).orderBy(asc(todos.no)),
  ]);
  /** The to-do a service is waiting on, while it's still to do */
  const openTodo = (id: string | null) => todoRows.find((todo) => todo.id === id && todo.state !== "done");
  const today = dayToday();
  const all = rows.map(({ id, slug, name, emoji, status, oneLine, guide }) => {
    const { categories, topics, askers, workflowGroups, workflows, actors, serviceGroups, services, category, audience, address, url, later, tools, say, checks } = fullGuide(guide);
    const topicsNow = topics.map((topic) => {
      const gaps = topicGaps(topic);
      return { ...topic, gaps, state: stateOf(gaps, !topic.sections.length), questions: topic.questions.map((question) => ({ ...question, result: resultOf(question, today) })) };
    });
    const workflowsNow = workflows.map((workflow) => {
      const gaps = workflowGaps(workflow);
      return { ...workflow, gaps, state: stateOf(gaps, !workflow.steps.length) };
    });
    const servicesNow = services.map((service) => ({ ...service, gaps: serviceGaps(service), todo: openTodo(service.todoId) ?? null }));
    return {
      product: { id, slug, name, emoji, status, oneLine, category, audience, address, url, later, tools, say, checks },
      categories: sorted(categories, topicsNow, ({ categoryId }) => categoryId),
      workflowGroups: sorted(workflowGroups, workflowsNow, ({ groupId }) => groupId),
      serviceGroups: sorted(serviceGroups, servicesNow, ({ groupId }) => groupId, ({ state }) => state === "now"),
      askers: sorted(askers, questionsOf(topicsNow), ({ asker }) => asker ?? "", ({ state }) => state === "knew"),
      actors,
    };
  });
  return { products: all, todos: todoRows };
});

type Loaded = Awaited<ReturnType<typeof loadProducts>>["products"][number];
type Part = "categories" | "workflowGroups" | "serviceGroups" | "askers";

const loadAll = async () => (await loadProducts()).products;
const findProduct = async (slug: string) => (await loadAll()).find(({ product }) => product.slug === slug);
const topicsOf = (found: Loaded) => found.categories.flatMap(({ items }) => items);
const workflowsOf = (found: Loaded) => found.workflowGroups.flatMap(({ items }) => items);
const servicesOf = (found: Loaded) => found.serviceGroups.flatMap(({ items }) => items);
const allQuestionsOf = (found: Loaded) => found.askers.flatMap(({ items }) => items);
const namesOf = (list: { id: string; name: string }[]) => list.map(({ id, name }) => ({ id, name }));

/** How far a part of the guide has got */
function countsOf(items: { state: string; gaps: number }[]) {
  return { all: items.length, written: items.filter(({ state }) => state === "written").length, gaps: items.reduce((sum, { gaps }) => sum + gaps, 0) };
}
const topicCounts = (found: Loaded) => {
  const topics = topicsOf(found);
  return { ...countsOf(topics), questions: topics.reduce((sum, { questions }) => sum + questions.length, 0) };
};
const questionCounts = (found: Loaded) => {
  const questions = allQuestionsOf(found);
  return {
    all: questions.length,
    groups: found.askers.filter(({ items }) => items.length).length,
    answered: questions.filter(({ answer, gaps }) => answer && !gaps).length,
    gaps: questions.reduce((sum, { gaps }) => sum + gaps, 0),
    written: questions.filter(({ state }) => state === "knew").length,
  };
};
const serviceCounts = (found: Loaded) => {
  const services = servicesOf(found);
  return {
    all: services.length,
    written: services.filter(({ state }) => state === "now").length,
    changing: services.filter(({ state }) => state === "move" || state === "gone").length,
    gaps: services.filter(({ gaps }) => gaps).length,
    todos: new Set(services.map(({ todo }) => todo?.id).filter(Boolean)).size,
  };
};
const workflowCounts = (found: Loaded) => {
  const workflows = workflowsOf(found);
  return { ...countsOf(workflows), steps: workflows.reduce((sum, { steps }) => sum + steps.length, 0) };
};

export const getProducts = async () => (await loadAll()).map(({ product }) => product);

/** A product, and what its side list shows */
export async function getProduct(slug: string) {
  const found = await findProduct(slug);
  const groups = (part: Part) => found![part].map(({ id, name, items }) => ({ id, name, count: items.length }));
  return found && { product: found.product, categories: groups("categories"), workflowGroups: groups("workflowGroups"), serviceGroups: groups("serviceGroups"), askers: groups("askers") };
}

export async function getProductOverview(slug: string) {
  const all = await loadAll();
  const index = all.findIndex(({ product }) => product.slug === slug);
  if (index < 0) return;
  const { product } = all[index];
  const { previous, next } = beside(all, index);
  return { product, topics: topicCounts(all[index]), workflows: workflowCounts(all[index]), stack: serviceCounts(all[index]), questions: questionCounts(all[index]), note: await getNote(`product/${product.id}`), previous: previous?.product, next: next?.product };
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
  return { product: found.product, group: groups[index], choices: namesOf(groups), topics: namesOf(topicsOf(found)), ...beside(namesOf(groups), index) };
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

export async function getProductQuestions(slug: string) {
  const found = await findProduct(slug);
  return found && { product: found.product, groups: found.askers, counts: questionCounts(found), topics: namesOf(topicsOf(found)) };
}

export async function getProductQuestion(slug: string, topicId: string, id: string) {
  const found = await findProduct(slug);
  if (!found) return;
  const questions = allQuestionsOf(found);
  const index = questions.findIndex((question) => question.id === `${topicId}/${id}`);
  if (index < 0) return;
  const { product, askers } = found;
  const question = questions[index];
  const askerName = (asker: string | null) => askers.find((group) => group.id === asker)?.name ?? "Anyone";
  return {
    product,
    question,
    asker: { id: question.asker ?? "", name: askerName(question.asker) },
    /** The other questions on its topic */
    same: questions.filter((other) => other.topic.id === topicId && other !== question).map(({ id, name, asker }) => ({ id, name, asker: askerName(asker) })),
    note: await getNote(`product/${product.id}/question/${topicId}/${id}`),
    choices: { askers: namesOf(askers), topics: namesOf(topicsOf(found)) },
    ...beside(namesOf(questions), index),
  };
}

export async function getProductStack(slug: string) {
  const found = await findProduct(slug);
  return found && { product: found.product, groups: found.serviceGroups, counts: serviceCounts(found) };
}

/** The same service in another product: the same id, or the same name */
const twinIn = (found: Loaded, service: { id: string; name: string }) =>
  servicesOf(found).find((other) => other.id === service.id || other.name.toLowerCase() === service.name.toLowerCase());

export async function getProductService(slug: string, id: string) {
  const { products: all, todos: todoRows } = await loadProducts();
  const found = all.find(({ product }) => product.slug === slug);
  if (!found) return;
  const services = servicesOf(found);
  const index = services.findIndex((service) => service.id === id);
  if (index < 0) return;
  const { product, serviceGroups } = found;
  const service = services[index];
  return {
    product,
    service,
    group: namesOf(serviceGroups).find((group) => group.id === service.groupId)!,
    /** The workflow steps that use it */
    steps: workflowsOf(found).flatMap((workflow) =>
      workflow.steps.flatMap((step, i) => (step.uses.includes(id) ? [{ workflow: { id: workflow.id, name: workflow.name }, number: i + 1, does: step.does }] : [])),
    ),
    /** The other products that have it too */
    others: all.flatMap((other) => {
      const twin = other !== found && twinIn(other, service);
      return twin ? [{ product: other.product, service: { id: twin.id, state: twin.state, text: twin.text } }] : [];
    }),
    note: await getNote(`product/${product.id}/service/${id}`),
    choices: { groups: namesOf(serviceGroups), todos: todoRows.filter((todo) => todo.state !== "done" || todo.id === service.todoId).map(({ id, no, title }) => ({ id, no, title })) },
    ...beside(namesOf(services), index),
  };
}

export async function getProductWorkflow(slug: string, id: string) {
  const found = await findProduct(slug);
  if (!found) return;
  const workflows = workflowsOf(found);
  const index = workflows.findIndex((workflow) => workflow.id === id);
  if (index < 0) return;
  const { product, workflowGroups, categories, actors, serviceGroups } = found;
  const workflow = workflows[index];
  return {
    product,
    workflow,
    group: namesOf(workflowGroups).find((group) => group.id === workflow.groupId)!,
    actors,
    /** Its related topics, by name */
    topics: topicsOf(found).filter((topic) => workflow.topics.includes(topic.id)).map(({ id, name }) => ({ id, name })),
    /** What its steps can use */
    services: namesOf(servicesOf(found)),
    note: await getNote(`product/${product.id}/workflow/${id}`),
    choices: { groups: namesOf(workflowGroups), services: serviceGroups.map(({ name, items }) => ({ name, options: namesOf(items) })).filter(({ options }) => options.length), topics: categories.map(({ name, items }) => ({ name, options: namesOf(items) })).filter(({ options }) => options.length) },
    ...beside(namesOf(workflows), index),
  };
}

/** For the Sections page */
export async function getProductCounts() {
  const all = await loadAll();
  const total = (count: (found: Loaded) => number) => all.reduce((sum, found) => sum + count(found), 0);
  return [
    { count: all.length, label: "products" },
    { count: all.filter(({ product }) => product.status === "live").length, label: "live" },
    { count: total((found) => topicsOf(found).length), label: "topics" },
    { count: total((found) => workflowsOf(found).length), label: "workflows" },
  ];
}
