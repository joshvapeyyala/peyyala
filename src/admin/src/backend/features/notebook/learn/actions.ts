"use server";

// Saves for Learn. To add something, leave out its id. To change it, send its
// id and only what changed.
import { failure, success } from "@peyyala/api/response";
import { learnCategories, learnQuestions, learnTopics, logEntries, notes, todos } from "@peyyala/db/peyyala/schema/index";
import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { db } from "@/backend/lib/db";
import { id, idOnly, LONG, picked, textOrNothing, title } from "@/backend/lib/inputs";
import { today } from "@/backend/lib/today";

const categoryInput = z.object({ id, name: title, hint: textOrNothing(160) }).partial();

/** Adds a category or changes one */
export async function saveCategory(input: z.input<typeof categoryInput>) {
  return runAction(categoryInput, input, async ({ id, name, hint }) => {
    if (!id && !name) return failure(400, "Give it a name", { field: "name" });
    if (name) {
      const sameName = sql`lower(${learnCategories.name}) = lower(${name})`;
      const taken = await db().$count(learnCategories, id ? and(sameName, ne(learnCategories.id, id)) : sameName);
      if (taken) return failure(409, `There's already a category called ${name}`, { field: "name" });
    }
    const [saved] = id
      ? await db().update(learnCategories).set({ name, hint, updatedAt: new Date() }).where(eq(learnCategories.id, id)).returning({ id: learnCategories.id })
      : await db()
          .insert(learnCategories)
          .values({ name: name!, hint, icon: "book", position: sql`(select coalesce(max(position), 0) + 1 from learn_categories)` })
          .returning({ id: learnCategories.id });
    return saved ? success(saved, "Category saved") : failure(404, "Category not found");
  });
}

/** Deletes a category with no topics in it */
export async function deleteCategory(input: z.input<typeof idOnly>) {
  return runAction(idOnly, input, async ({ id }) => {
    if (await db().$count(learnTopics, eq(learnTopics.categoryId, id))) return failure(409, "It still has topics. Move or delete them first.");
    const deleted = await db().delete(learnCategories).where(eq(learnCategories.id, id)).returning({ id: learnCategories.id });
    return deleted.length ? success({ id }, "Category deleted") : failure(404, "Category not found");
  });
}

const words = textOrNothing(LONG);
const termInput = z.object({ term: z.string().trim().min(1).max(120, "Keep each word under 120 characters"), meaning: z.string().trim().max(500, "Keep each meaning under 500 characters") });
const topicInput = z
  .object({
    id,
    name: title,
    oneLine: textOrNothing(160),
    categoryId: id,
    what: words,
    why: words,
    here: words,
    records: words,
    terms: z.array(termInput).max(100, "That's more than 100 words"),
    say: words,
    related: picked,
  })
  .partial();

/** Adds a topic or changes one: its facts, one of its parts, or what's related */
export async function saveTopic(input: z.input<typeof topicInput>) {
  return runAction(topicInput, input, async ({ id, name, categoryId, ...change }) => {
    const related = change.related?.filter((other) => other !== id);
    if (related?.length && (await db().$count(learnTopics, inArray(learnTopics.id, related))) < related.length) {
      return failure(400, "Something you picked isn't there any more. Reload the page.");
    }
    if (!id && !name) return failure(400, "Give it a name", { field: "name" });
    if (!id && !categoryId) return failure(400, "Pick a category", { field: "categoryId" });
    const fields = { ...change, related, name, categoryId };
    const last = sql`(select coalesce(max(position), 0) + 1 from learn_topics)`;
    const [saved] = id
      ? await db().update(learnTopics).set({ ...fields, updatedAt: new Date() }).where(eq(learnTopics.id, id)).returning({ id: learnTopics.id })
      : await db()
          .insert(learnTopics)
          .values({ ...fields, name: name!, categoryId: categoryId!, position: last })
          .returning({ id: learnTopics.id });
    return saved ? success(saved, "Topic saved") : failure(404, "Topic not found");
  });
}

/** The lists of topic ids a deleted topic is taken out of */
const TOPIC_LISTS = [
  { table: learnTopics, key: "related" },
  { table: todos, key: "topics" },
  { table: logEntries, key: "topics" },
] as const;

/** Deletes a topic, its questions and its notes */
export async function deleteTopic(input: z.input<typeof idOnly>) {
  return runAction(idOnly, input, async ({ id }) => {
    const deleted = await db().transaction(async (tx) => {
      for (const { table, key } of TOPIC_LISTS) {
        const list = sql.identifier(key);
        await tx.execute(sql`update ${table} set ${list} = ${list} - ${id}::text where ${list} ? ${id}::text`);
      }
      await tx.delete(notes).where(eq(notes.key, `topic/${id}`));
      return tx.delete(learnTopics).where(eq(learnTopics.id, id)).returning({ id: learnTopics.id });
    });
    return deleted.length ? success({ id }, "Topic deleted") : failure(404, "Topic not found");
  });
}

const questionInput = z
  .object({ id, topicId: id, question: z.string().trim().min(1, "Write the question").max(200, "Keep it under 200 characters"), answer: words })
  .partial();

/** Adds a question to a topic, or changes one */
export async function saveQuestion(input: z.input<typeof questionInput>) {
  return runAction(questionInput, input, async ({ id, topicId, question, answer }) => {
    if (!id && !question) return failure(400, "Write the question", { field: "question" });
    if (!id && !topicId) return failure(400, "Say which topic it's for");
    const [saved] = id
      ? await db().update(learnQuestions).set({ question, answer, updatedAt: new Date() }).where(eq(learnQuestions.id, id)).returning({ id: learnQuestions.id })
      : await db()
          .insert(learnQuestions)
          .values({ topicId: topicId!, question: question!, answer, position: sql`(select coalesce(max(position), 0) + 1 from learn_questions where topic_id = ${topicId})` })
          .returning({ id: learnQuestions.id });
    return saved ? success(saved, "Question saved") : failure(404, "Question not found");
  });
}

export async function deleteQuestion(input: z.input<typeof idOnly>) {
  return runAction(idOnly, input, async ({ id }) => {
    const deleted = await db().delete(learnQuestions).where(eq(learnQuestions.id, id)).returning({ id: learnQuestions.id });
    return deleted.length ? success({ id }, "Question deleted") : failure(404, "Question not found");
  });
}

const answerInput = z.object({ kind: z.enum(["question", "entry"]), id, knew: z.boolean() });

/** Whether you knew a question, or the why of a log entry, today */
export async function recordAnswer(input: z.input<typeof answerInput>) {
  return runAction(answerInput, input, async ({ kind, id, knew }) => {
    const table = kind === "question" ? learnQuestions : logEntries;
    const saved = await db().update(table).set({ knew, answeredOn: today() }).where(eq(table.id, id)).returning({ id: table.id });
    return saved.length ? success({ id }, "Answer saved") : failure(404, "Question not found");
  });
}
