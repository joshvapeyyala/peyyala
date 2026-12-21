"use server";

// Saves for Essentials. The list is shared by every plan, in the essentials
// table; each plan's answers are in its content. To add an essential, leave
// out its id. To change one, send its id and only what changed.
import { failure, success } from "@peyyala/api/response";
import { essentials, plans, todos, type PlanEssential } from "@peyyala/db/peyyala/schema/index";
import { STARTING_ESSENTIALS } from "@peyyala/db/essentials";
import { and, eq, max, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { db } from "@/backend/lib/db";
import { id as uuid, textOrNothing } from "@/backend/lib/inputs";
import { deleteTodo } from "../../work/actions";
import { shortId } from "../../products/guide";
import { changePlan } from "../content";
import { anchorOf, ESSENTIAL_ANSWERS, ESSENTIAL_LEVELS } from "../rules";

const name = z.string().trim().min(1, "Give it a name").max(60, "Keep it under 60 characters");
/** "All" is the page with every group on it */
const area = z
  .string()
  .trim()
  .min(1, "Give the group a name")
  .max(40, "Keep it under 40 characters")
  .refine((group) => group.toLowerCase() !== "all", "Call the group something other than All");

/** The essential itself, the same for every plan */
const shared = { name, area, why: textOrNothing(300), example: textOrNothing(300), level: z.enum(ESSENTIAL_LEVELS) };
/** One plan's answer to it */
const answer = {
  answer: z.enum(ESSENTIAL_ANSWERS).or(z.literal("").transform(() => null)).nullable(),
  how: textOrNothing(600),
  dep: shortId.or(z.literal("").transform(() => null)).nullable(),
  note: textOrNothing(600),
};

const essentialInput = z.object({ id: uuid.optional(), plan: uuid.optional(), ...shared, ...answer }).partial({ name: true, area: true, why: true, example: true, level: true, answer: true, how: true, dep: true, note: true });

const inPlan = z.object({ plan: uuid, id: uuid });

/** Why that name can't be used, if it can't */
async function nameTaken(wanted: string, id?: string) {
  const [same] = await db()
    .select({ name: essentials.name })
    .from(essentials)
    .where(and(sql`lower(${essentials.name}) = lower(${wanted})`, id ? ne(essentials.id, id) : undefined));
  return same && failure(409, `There's already an essential called ${same.name}`, { field: "name" });
}

/** Changes a plan's answer to one essential. An answer with nothing left in it goes. */
function answerIn(list: PlanEssential[], id: string, change: Partial<Omit<PlanEssential, "id">>) {
  const found = list.find((one) => one.id === id);
  const next: PlanEssential = { id, answer: null, how: null, dep: null, note: null, todo: null, ...found, ...Object.fromEntries(Object.entries(change).filter(([, value]) => value !== undefined)) };
  const empty = !next.answer && !next.how && !next.dep && !next.note && !next.todo;
  const rest = list.filter((one) => one.id !== id);
  list.splice(0, list.length, ...(empty ? rest : found ? list.map((one) => (one.id === id ? next : one)) : [...list, next]));
}

/** Adds an essential to the list, or changes one and the plan's answer to it */
export async function saveEssential(input: z.input<typeof essentialInput>) {
  return runAction(essentialInput, input, async ({ id, plan, answer, how, dep, note, ...change }) => {
    if (!id && (!change.name || !change.area)) return failure(400, change.name ? "Give the group a name" : "Give it a name", { field: change.name ? "area" : "name" });
    const taken = change.name && (await nameTaken(change.name, id));
    if (taken) return taken;
    if (id && !(await db().$count(essentials, eq(essentials.id, id)))) return failure(404, "That essential isn't on the list any more. Reload the page.");

    if (id && plan) {
      const answered = await changePlan(plan, ({ essentials: answers, dependencies }) => {
        if (dep && !dependencies.some((dependency) => dependency.id === dep)) return failure(400, "That dependency isn't there any more. Reload the page.", { field: "dep" });
        answerIn(answers, id, { answer, how, dep, note });
        return success({ id }, "Answer saved");
      });
      if (answered.hasError) return answered;
    }

    if (!id) {
      const [{ last }] = await db().select({ last: max(essentials.position) }).from(essentials);
      const [added] = await db()
        .insert(essentials)
        .values({ name: change.name!, area: change.area!, why: change.why ?? null, example: change.example ?? null, level: change.level ?? "later", position: (last ?? 0) + 1 })
        .returning({ id: essentials.id });
      return success({ id: added.id }, "Essential added");
    }
    if (Object.values(change).some((value) => value !== undefined)) await db().update(essentials).set({ ...change, updatedAt: new Date() }).where(eq(essentials.id, id));
    return success({ id }, "Essential saved");
  });
}

/** Every plan's answers to these, gone too */
async function forgetAnswers(ids: string[]) {
  if (!ids.length) return;
  const rows = await db().select({ id: plans.id, content: plans.content }).from(plans);
  for (const row of rows) {
    const kept = row.content.essentials?.filter((one) => !ids.includes(one.id));
    if (kept && kept.length !== row.content.essentials?.length) await db().update(plans).set({ content: { ...row.content, essentials: kept } }).where(eq(plans.id, row.id));
  }
}

/** Takes an essential off the list, for every plan */
export async function deleteEssential(input: string) {
  return runAction(uuid, input, async (id) => {
    const deleted = await db().delete(essentials).where(eq(essentials.id, id)).returning({ id: essentials.id });
    if (!deleted.length) return failure(404, "Essential not found");
    await forgetAnswers([id]);
    return success({ id }, "Essential deleted");
  });
}

const groupInput = z.object({ from: z.string().trim().min(1), to: area });

/** Renames a group, for every plan. Answers with its new id, for its address. */
export async function renameEssentialGroup(input: z.input<typeof groupInput>) {
  return runAction(groupInput, input, async ({ from, to }) => {
    const [other] = await db()
      .select({ area: essentials.area })
      .from(essentials)
      .where(and(sql`lower(${essentials.area}) = lower(${to})`, ne(essentials.area, from)))
      .limit(1);
    if (other) return failure(409, `There's already a group called ${other.area}`, { field: "name" });
    const renamed = await db().update(essentials).set({ area: to, updatedAt: new Date() }).where(eq(essentials.area, from)).returning({ id: essentials.id });
    return renamed.length ? success({ id: anchorOf(to) }, "Group renamed") : failure(404, "Group not found");
  });
}

/** Takes a group and everything in it off the list */
export async function deleteEssentialGroup(input: string) {
  return runAction(groupInput.shape.from, input, async (group) => {
    const deleted = await db().delete(essentials).where(eq(essentials.area, group)).returning({ id: essentials.id });
    await forgetAnswers(deleted.map(({ id }) => id));
    return success({ id: group }, "Group deleted");
  });
}

const listInput = z.array(z.object({ id: uuid, position: z.number().int(), ...shared })).max(500);

/** Puts the list back as it was, for Undo after going back to the starting list */
export async function putEssentialList(input: z.input<typeof listInput>) {
  return runAction(listInput, input, async (rows) => {
    await db().transaction(async (tx) => {
      await tx.delete(essentials);
      if (rows.length) await tx.insert(essentials).values(rows);
    });
    return success({ id: "list" }, "List put back");
  });
}

/** The list every plan starts with. Answers to the starting ones stay, as their ids do. */
export async function startEssentialsOver() {
  return runAction(z.undefined(), undefined, async () => {
    await db().transaction(async (tx) => {
      await tx.delete(essentials);
      await tx.insert(essentials).values(STARTING_ESSENTIALS.map((row, i) => ({ ...row, position: i + 1 })));
    });
    return success({ id: "list" }, "Back to the starting list");
  });
}

/** A to-do in Work for an essential that's planned, linked to the answer */
export async function addEssentialToWork(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, async ({ plan, id }) => {
    const [essential] = await db().select({ name: essentials.name, why: essentials.why }).from(essentials).where(eq(essentials.id, id));
    if (!essential) return failure(404, "That essential isn't on the list any more. Reload the page.");
    const [row] = await db().select({ name: plans.name, content: plans.content }).from(plans).where(eq(plans.id, plan));
    if (!row) return failure(404, "Plan not found");
    const how = row.content.essentials?.find((one) => one.id === id)?.how;
    const [todo] = await db()
      .insert(todos)
      .values({ title: `${essential.name} for ${row.name}`.slice(0, 120), source: "Essentials", why: how ?? essential.why })
      .returning({ id: todos.id, no: todos.no });
    const linked = await changePlan(plan, ({ essentials: answers }) => {
      answerIn(answers, id, { todo: todo.id });
      return success({ id: todo.id }, "Added to Work");
    });
    return linked.hasError ? linked : success({ id: todo.id, no: todo.no }, `Added TD-${todo.no} to Work`);
  });
}

/** Undo for Add to Work: the to-do goes, and so does the link */
export async function removeEssentialFromWork(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, async ({ plan, id }) => {
    let todo: string | null = null;
    const unlinked = await changePlan(plan, ({ essentials: answers }) => {
      todo = answers.find((one) => one.id === id)?.todo ?? null;
      answerIn(answers, id, { todo: null });
      return success({ id }, "Taken out of Work");
    });
    if (unlinked.hasError || !todo) return unlinked;
    const deleted = await deleteTodo({ id: todo });
    return deleted.hasError ? deleted : unlinked;
  });
}
