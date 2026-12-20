// Fills an empty Notebook with the sample content, to try it out on a laptop.
// Never run by the deploy. If there's anything in the Notebook, it does nothing.
//   pnpm db:sample
import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import * as sample from "./peyyala/sample/notebook";
import { learnCategories, learnTopics, logEntries, notes, todos } from "./peyyala/schema";
import { runDbScript } from "./script";

// One real id per short one, the same every time it's asked for
const real = new Map<string, string>();
function idOf(short: string) {
  if (!real.has(short)) real.set(short, randomUUID());
  return real.get(short)!;
}
const category = (short: string) => idOf(`category ${short}`);
const topic = (short: string) => idOf(`topic ${short}`);
const todo = (short: string) => idOf(`todo ${short}`);

runDbScript("Nothing was added", async ({ db }) => {
  const used = await Promise.all([todos, logEntries, learnCategories, notes].map((table) => db.$count(table)));
  if (used.some((count) => count > 0)) return console.log("The Notebook already has something in it. Nothing was added.");

  await db.transaction(async (tx) => {
    await tx.insert(learnCategories).values(sample.categories.map((row, i) => ({ ...row, id: category(row.id), position: i + 1 })));
    await tx.insert(learnTopics).values(sample.topics.map((row, i) => ({ ...row, id: topic(row.id), categoryId: category(row.category), position: i + 1 })));
    await tx.insert(todos).values(
      sample.todos.map(({ steps = [], needs = [], topics = [], doneOn, ...row }) => ({
        ...row,
        id: todo(row.id),
        categoryId: category(row.category),
        steps: steps.map((text) => ({ text, done: false })),
        needs: needs.map(todo),
        topics: topics.map(topic),
        doneAt: doneOn ? new Date(`${doneOn}T12:00:00+05:30`) : null,
      })),
    );
    // The next to-do carries on from the highest number
    await tx.execute(sql`select setval(pg_get_serial_sequence('todos', 'no'), (select max(no) from todos))`);
    await tx.insert(logEntries).values(sample.logEntries.map(({ topics, ...row }) => ({ ...row, categoryId: category(row.category), todoId: todo(row.todo), topics: topics.map(topic) })));
    await tx.insert(notes).values({ key: "focus", body: sample.focus });
  });
  console.log(`✓ Added ${sample.todos.length} to-dos, ${sample.logEntries.length} log entries and ${sample.topics.length} topics.`);
});
