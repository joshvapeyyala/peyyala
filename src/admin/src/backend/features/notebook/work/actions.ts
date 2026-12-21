"use server";

// Saves for Work. To add something, leave out its id. To change it, send its
// id and only what changed.
import { failure, success } from "@peyyala/api/response";
import { learnTopics, logEntries, notes, todos, todoStateEnum, urgencyEnum } from "@peyyala/db/peyyala/schema/index";
import { eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { db } from "@/backend/lib/db";
import { dayOrNothing, id, idOnly, idOrNothing, LONG, picked, requiredDay, textOrNothing, title } from "@/backend/lib/inputs";
import { waitingOn } from "./rules";

const todoInput = z
  .object({
    id,
    title,
    note: textOrNothing(160),
    urgency: z.enum(urgencyEnum.enumValues),
    categoryId: idOrNothing,
    source: textOrNothing(60),
    state: z.enum(todoStateEnum.enumValues),
    started: z.boolean(),
    why: textOrNothing(LONG),
    steps: z.array(z.object({ text: z.string().trim().min(1).max(500, "Keep each step under 500 characters"), done: z.boolean() })).max(100, "That's more than 100 steps"),
    needs: picked,
    topics: picked,
    dueOn: dayOrNothing,
    notBefore: dayOrNothing,
    /** Only with state "snoozed" */
    snoozedUntil: requiredDay.nullable(),
    /** Only with state "done". Left out, it's now; Undo sends the old one. */
    doneAt: z.date().nullable(),
  })
  .partial()
  .refine((todo) => todo.id || todo.title, { message: "Say what there is to do", path: ["title"] })
  .refine((todo) => todo.state !== "snoozed" || todo.snoozedUntil, { message: "Pick a day for it to come back", path: ["snoozedUntil"] });

const entryInput = z
  .object({
    id,
    day: requiredDay,
    title,
    categoryId: idOrNothing,
    todoId: idOrNothing,
    what: textOrNothing(LONG),
    why: textOrNothing(LONG),
    instead: textOrNothing(LONG),
    topics: picked,
  })
  .partial();

const gone = () => failure(400, "Something you picked isn't there any more. Reload the page.");

const missingTopics = async (ids: string[] = []) => ids.length > 0 && (await db().$count(learnTopics, inArray(learnTopics.id, ids))) < ids.length;

/** Why a to-do can't need these ones first, if it can't */
async function needsProblem(todoId: string | undefined, needs: string[]) {
  if (!needs.length) return;
  const all = await db().select({ id: todos.id, no: todos.no, needs: todos.needs }).from(todos);
  if (needs.some((need) => !all.some((todo) => todo.id === need))) return gone();
  if (!todoId) return;
  if (needs.includes(todoId)) return failure(400, "A to-do can't need itself first", { field: "needs" });
  const waiting = waitingOn(todoId, all);
  const loop = all.find((todo) => needs.includes(todo.id) && waiting.has(todo.id));
  if (loop) return failure(400, `TD-${loop.no} is already waiting for this one`, { field: "needs" });
}

/** Adds a to-do or changes one. Also Start, Done, Snooze and the rest. */
export async function saveTodo(input: z.input<typeof todoInput>) {
  return runAction(todoInput, input, async ({ id, title, snoozedUntil, doneAt, ...change }) => {
    const problem = (await needsProblem(id, change.needs ?? [])) ?? ((await missingTopics(change.topics)) ? gone() : undefined);
    if (problem) return problem;

    const { state } = change;
    const fields = {
      ...change,
      // These two only mean something in their own state
      ...(state && { snoozedUntil: state === "snoozed" ? snoozedUntil : null, doneAt: state === "done" ? (doneAt ?? new Date()) : null }),
    };
    const [saved] = id
      ? await db()
          .update(todos)
          .set({ ...fields, title, updatedAt: new Date() })
          .where(eq(todos.id, id))
          .returning({ id: todos.id, no: todos.no })
      : await db()
          .insert(todos)
          .values({ ...fields, title: title! })
          .returning({ id: todos.id, no: todos.no });
    return saved ? success(saved, "To-do saved") : failure(404, "To-do not found");
  });
}

/** Deletes a to-do and its notes. Its log entries stay. */
export async function deleteTodo(input: z.input<typeof idOnly>) {
  return runAction(idOnly, input, async ({ id }) => {
    const deleted = await db().transaction(async (tx) => {
      await tx
        .update(todos)
        .set({ needs: sql`${todos.needs} - ${id}::text` })
        .where(sql`${todos.needs} ? ${id}::text`);
      await tx.delete(notes).where(eq(notes.key, `todo/${id}`));
      return tx.delete(todos).where(eq(todos.id, id)).returning({ id: todos.id });
    });
    return deleted.length ? success({ id }, "To-do deleted") : failure(404, "To-do not found");
  });
}

const orderInput = z.object({ ids: picked.pipe(z.array(id).min(1)) });

/** Saves your order. To-dos that aren't in it lose their place. */
export async function moveTodos(input: z.input<typeof orderInput>) {
  return runAction(orderInput, input, async ({ ids }) => {
    await db()
      .update(todos)
      .set({ position: sql`array_position(${sql.param(ids)}::uuid[], ${todos.id})` });
    return success({}, "Order saved");
  });
}

/** Adds a log entry or changes one */
export async function saveLogEntry(input: z.input<typeof entryInput>) {
  return runAction(entryInput, input, async ({ id, day, title, ...change }) => {
    if (await missingTopics(change.topics)) return gone();
    if (!id && !title) return failure(400, "Give it a name", { field: "title" });
    if (!id && !day) return failure(400, "Pick a day", { field: "day" });
    const [saved] = id
      ? await db()
          .update(logEntries)
          .set({ ...change, day, title, updatedAt: new Date() })
          .where(eq(logEntries.id, id))
          .returning({ id: logEntries.id })
      : await db()
          .insert(logEntries)
          .values({ ...change, day: day!, title: title! })
          .returning({ id: logEntries.id });
    return saved ? success(saved, "Log entry saved") : failure(404, "Log entry not found");
  });
}

/** Deletes a log entry and its notes */
export async function deleteLogEntry(input: z.input<typeof idOnly>) {
  return runAction(idOnly, input, async ({ id }) => {
    const deleted = await db().transaction(async (tx) => {
      await tx.delete(notes).where(eq(notes.key, `log/${id}`));
      return tx.delete(logEntries).where(eq(logEntries.id, id)).returning({ id: logEntries.id });
    });
    return deleted.length ? success({ id }, "Log entry deleted") : failure(404, "Log entry not found");
  });
}
