// Fills one section of the Notebook with its sample content, to try it out on a
// laptop. Never run by the deploy. A section with anything in it is left alone.
//   pnpm db:sample learn    Learn's categories, topics and questions
//   pnpm db:sample work     Work's to-dos and log, which point at Learn's topics
//   pnpm db:sample products What's known about each product
//   pnpm db:sample plans    Your plans
import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import * as learn from "./peyyala/sample/learn";
import { productTopics } from "./peyyala/sample/product-topics";
import { productServices } from "./peyyala/sample/product-services";
import { productWorkflows } from "./peyyala/sample/product-workflows";
import { planApis } from "./peyyala/sample/plan-apis";
import { planDependencies } from "./peyyala/sample/plan-dependencies";
import { planDesign } from "./peyyala/sample/plan-design";
import { planFeatures } from "./peyyala/sample/plan-features";
import { planEssentials } from "./peyyala/sample/plan-essentials";
import { planFolders } from "./peyyala/sample/plan-folders";
import { planJobs } from "./peyyala/sample/plan-jobs";
import { planSettings } from "./peyyala/sample/plan-settings";
import { planTables } from "./peyyala/sample/plan-tables";
import { plans as samplePlans } from "./peyyala/sample/plans";
import { products as sampleProducts } from "./peyyala/sample/products";
import * as work from "./peyyala/sample/work";
import { learnCategories, learnQuestions, learnTopics, logEntries, notes, plans, products, todos } from "./peyyala/schema";
import { startEssentials } from "./essentials";
import { runDbScript } from "./script";

type Db = Parameters<Parameters<typeof runDbScript>[1]>[0]["db"];

/** One real id per short one, the same every time it's asked for */
function newIds() {
  const real = new Map<string, string>();
  return (short: string) => {
    if (!real.has(short)) real.set(short, randomUUID());
    return real.get(short)!;
  };
}

async function fillLearn(db: Db) {
  if (await db.$count(learnCategories)) return;
  const category = newIds();
  const topic = newIds();
  await db.transaction(async (tx) => {
    await tx.insert(learnCategories).values(learn.categories.map((row, i) => ({ ...row, id: category(row.id), position: i + 1 })));
    await tx.insert(learnTopics).values(
      learn.topics.map((row, i) => ({ ...row, id: topic(row.id), categoryId: category(row.category), related: row.related.map(topic), position: i + 1 })),
    );
    await tx.insert(learnQuestions).values(learn.topics.flatMap(({ id, questions }) => questions.map((row, i) => ({ ...row, topicId: topic(id), position: i + 1 }))));
  });
  return `${learn.categories.length} categories and ${learn.topics.length} topics`;
}

async function fillWork(db: Db) {
  if ((await db.$count(todos)) + (await db.$count(logEntries))) return;
  // Learn's rows are found by name. Any you don't have are left out.
  const [categories, topics] = await Promise.all([db.select().from(learnCategories), db.select().from(learnTopics)]);
  const nameOf = (list: { id: string; name: string }[], short: string) => list.find(({ id }) => id === short)?.name;
  const category = (short: string) => categories.find(({ name }) => name === nameOf(learn.categories, short))?.id;
  const topicsOf = (shorts: string[] = []) => topics.filter(({ name }) => shorts.some((short) => nameOf(learn.topics, short) === name)).map(({ id }) => id);
  const todo = newIds();

  await db.transaction(async (tx) => {
    await tx.insert(todos).values(
      work.todos.map(({ steps = [], needs = [], topics, doneOn, ...row }) => ({
        ...row,
        id: todo(row.id),
        categoryId: category(row.category),
        steps: steps.map((text) => ({ text, done: false })),
        needs: needs.map(todo),
        topics: topicsOf(topics),
        doneAt: doneOn ? new Date(`${doneOn}T12:00:00+05:30`) : null,
      })),
    );
    // The next to-do carries on from the highest number
    await tx.execute(sql`select setval(pg_get_serial_sequence('todos', 'no'), (select max(no) from todos))`);
    await tx.insert(logEntries).values(work.logEntries.map(({ topics, ...row }) => ({ ...row, categoryId: category(row.category), todoId: todo(row.todo), topics: topicsOf(topics) })));
    await tx.insert(notes).values({ key: "focus", body: work.focus }).onConflictDoNothing();
  });
  return `${work.todos.length} to-dos and ${work.logEntries.length} log entries`;
}

async function fillProducts(db: Db) {
  const rows = sampleProducts.map((row) => ({ ...row, guide: { ...row.guide, topics: productTopics[row.slug], ...productWorkflows[row.slug], services: productServices[row.slug] } }));
  if (!(await db.$count(products))) {
    await db.insert(products).values(rows.map((row, i) => ({ ...row, position: i + 1 })));
    return `${rows.length} products`;
  }
  // Products added before a part of their guide was: only those with none of
  // that part get it, with its groups
  const parts = [
    { name: "topics", fill: (guide: (typeof rows)[number]["guide"]) => ({ topics: guide.topics }) },
    { name: "workflows", fill: ({ workflows, workflowGroups }: (typeof rows)[number]["guide"]) => ({ workflows, workflowGroups }) },
    { name: "services", fill: ({ services }: (typeof rows)[number]["guide"]) => ({ services }) },
  ] as const;
  const filled: string[] = [];
  for (const { name, fill } of parts) {
    let count = 0;
    for (const { slug, guide } of rows) {
      const part = fill(guide);
      if (!(part as Record<string, unknown[] | undefined>)[name]?.length) continue;
      const added = await db
        .update(products)
        .set({ guide: sql`${products.guide} || ${JSON.stringify(part)}::jsonb` })
        .where(sql`${products.slug} = ${slug} and jsonb_array_length(coalesce(${products.guide}->${name}, '[]')) = 0`)
        .returning({ id: products.id });
      count += added.length;
    }
    if (count) filled.push(`${name} to ${count} products`);
  }
  return filled.join(", ") || undefined;
}

async function fillPlans(db: Db) {
  const rows = samplePlans.map((row) => ({ ...row, content: { ...row.content, ...planFeatures[row.slug], ...planDesign[row.slug], dependencies: planDependencies[row.slug], ...planTables[row.slug], ...planApis[row.slug], jobs: planJobs[row.slug], settings: planSettings[row.slug], folders: planFolders[row.slug], essentials: planEssentials[row.slug] } }));
  // The answers are to the starting list
  await startEssentials(db);
  if (!(await db.$count(plans))) {
    await db.insert(plans).values(rows.map((row, i) => ({ ...row, position: i + 1 })));
    return `${rows.length} plans`;
  }
  // Plans added before a part of them was: only those with none of that part get it
  type Content = (typeof rows)[number]["content"];
  // name: the key in a plan's content, and in the message unless said is given
  const parts: { name: string; said?: string; fill: (content: Content) => Partial<Content> }[] = [
    { name: "features", fill: ({ areas, features }: Content) => ({ areas, features }) },
    { name: "parts", fill: ({ parts, arrows, flows }: Content) => ({ parts, arrows, flows }) },
    { name: "decisions", fill: ({ decisions }: Content) => ({ decisions }) },
    { name: "dependencies", fill: ({ dependencies }: Content) => ({ dependencies }) },
    { name: "tables", fill: ({ tableGroups, tables }: Content) => ({ tableGroups, tables }) },
    { name: "apis", said: "APIs", fill: ({ apiGroups, apis }: Content) => ({ apiGroups, apis }) },
    { name: "jobs", fill: ({ jobs }: Content) => ({ jobs }) },
    { name: "settings", fill: ({ settings }: Content) => ({ settings }) },
    { name: "folders", fill: ({ folders }: Content) => ({ folders }) },
    { name: "essentials", fill: ({ essentials }: Content) => ({ essentials }) },
  ];
  const filled: string[] = [];
  for (const { name, said = name, fill } of parts) {
    let count = 0;
    for (const row of rows) {
      const added = await db
        .update(plans)
        .set({ content: sql`${plans.content} || ${JSON.stringify(fill(row.content))}::jsonb` })
        .where(sql`${plans.slug} = ${row.slug} and jsonb_array_length(coalesce(${plans.content}->${name}, '[]')) = 0`)
        .returning({ id: plans.id });
      count += added.length;
    }
    if (count) filled.push(`${said} to ${count} plans`);
  }
  return filled.join(", ") || undefined;
}

const SECTIONS: Record<string, (db: Db) => Promise<string | undefined>> = { learn: fillLearn, work: fillWork, products: fillProducts, plans: fillPlans };

runDbScript("Nothing was added", async ({ db }) => {
  const section = process.argv[2];
  const fill = Object.hasOwn(SECTIONS, section ?? "") && SECTIONS[section];
  if (!fill) throw new Error(`Say which section: ${Object.keys(SECTIONS).join(" or ")}`);
  const added = await fill(db);
  console.log(added ? `✓ Added ${added}.` : `There's already something in ${section}. Nothing was added.`);
});
