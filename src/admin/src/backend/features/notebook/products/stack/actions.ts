"use server";

// Saves for what a product runs on. To add a service, leave out its id. To
// change one, send its id and only what changed.
import { randomUUID } from "node:crypto";
import { failure } from "@peyyala/api/response";
import { notes, todos } from "@peyyala/db/peyyala/schema/index";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { db } from "@/backend/lib/db";
import { id as rowId, LONG, textOrNothing, title } from "@/backend/lib/inputs";
import { changeGuide, put, shortId, take } from "../guide";

const id = shortId;
const product = rowId;

const serviceInput = z.object({
  product,
  id: id.optional(),
  name: title.optional(),
  oneLine: textOrNothing(160).optional(),
  groupId: id.optional(),
  state: z.enum(["now", "move", "plan", "gone", "fill"]).optional(),
  own: z.boolean().optional(),
  text: textOrNothing(LONG).optional(),
  todoId: rowId.or(z.literal("").transform(() => null)).nullish(),
});

export async function saveProductService(input: z.input<typeof serviceInput>) {
  return runAction(serviceInput, input, async ({ product, id, ...change }) => {
    if (change.todoId && !(await db().$count(todos, eq(todos.id, change.todoId)))) return failure(400, "That to-do isn't there any more", { field: "todoId" });
    return changeGuide(product, ({ serviceGroups, services }) => {
      const { name, groupId } = change;
      if (!id && !name) return failure(400, "Give it a name", { field: "name" });
      if (name && services.some((other) => other.id !== id && other.name.toLowerCase() === name.toLowerCase())) {
        return failure(409, `There's already a service called ${name}`, { field: "name" });
      }
      if ((!id || groupId) && !serviceGroups.some((group) => group.id === groupId)) return failure(400, "Pick a group", { field: "groupId" });
      const fresh = () => ({ id: randomUUID(), name: name!, groupId: groupId!, oneLine: null, state: "plan" as const, own: true, text: null, todoId: null });
      return put(services, id, change, fresh, "Service");
    });
  });
}

const inProduct = z.object({ product, id });

/** Deletes a service and your notes on it. Workflow steps stop using it. */
export async function deleteProductService(input: z.input<typeof inProduct>) {
  return runAction(inProduct, input, async ({ product, id }) => {
    const deleted = await changeGuide(product, ({ services, workflows }) => {
      for (const step of workflows.flatMap(({ steps }) => steps)) step.uses = step.uses.filter((service) => service !== id);
      return take(services, id, "Service");
    });
    if (!deleted.hasError) await db().delete(notes).where(eq(notes.key, `product/${product}/service/${id}`));
    return deleted;
  });
}
