"use server";

// Saves for a product's workflows and their steps. To add something, leave out
// its id. To change it, send its id and only what changed.
import { randomUUID } from "node:crypto";
import { failure } from "@peyyala/api/response";
import { notes } from "@peyyala/db/peyyala/schema/index";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { db } from "@/backend/lib/db";
import { id as rowId, LONG, textOrNothing, title } from "@/backend/lib/inputs";
import { changeGuide, inItem, put, shortId, take, type Saved } from "../guide";
import type { FullGuide } from "../rules";

const id = shortId;
const product = rowId;
const workflow = id;

/** What can go wrong, one per line */
const fails = z.array(z.string().trim().min(1).max(300, "Keep each line under 300 characters")).max(30, "Keep it to 30 lines").optional();

const inWorkflow = (guide: FullGuide, id: string, change: (workflow: FullGuide["workflows"][number]) => Saved) => inItem(guide.workflows, id, "Workflow", change);

const workflowInput = z.object({
  product,
  id: id.optional(),
  name: title.optional(),
  oneLine: textOrNothing(160).optional(),
  groupId: id.optional(),
  start: textOrNothing(600).optional(),
  end: textOrNothing(600).optional(),
  fails,
  topics: z.array(id).max(200).optional(),
});

export async function saveProductWorkflow(input: z.input<typeof workflowInput>) {
  return runAction(workflowInput, input, ({ product, id, topics, ...change }) =>
    changeGuide(product, (guide) => {
      const { workflowGroups, workflows } = guide;
      if (!id && !change.name) return failure(400, "Give it a name", { field: "name" });
      if ((!id || change.groupId) && !workflowGroups.some((group) => group.id === change.groupId)) return failure(400, "Pick a group", { field: "groupId" });
      // Only topics there still are
      const related = topics?.filter((topic) => guide.topics.some((other) => other.id === topic));
      const fresh = () => ({ id: randomUUID(), name: change.name!, groupId: change.groupId!, oneLine: null, start: null, end: null, steps: [], fails: [], topics: [] });
      return put(workflows, id, { ...change, topics: related }, fresh, "Workflow");
    }),
  );
}

const inProduct = z.object({ product, id });

/** Deletes a workflow, with its steps and your notes on it */
export async function deleteProductWorkflow(input: z.input<typeof inProduct>) {
  return runAction(inProduct, input, async ({ product, id }) => {
    const deleted = await changeGuide(product, ({ workflows }) => take(workflows, id, "Workflow"));
    if (!deleted.hasError) await db().delete(notes).where(eq(notes.key, `product/${product}/workflow/${id}`));
    return deleted;
  });
}

const stepInput = z.object({
  product,
  workflow,
  id: id.optional(),
  by: id.or(z.literal("")).optional(),
  /** Someone who isn't on the list yet: they're added, and do the step */
  newActor: textOrNothing(40).optional(),
  does: z.string().trim().min(1, "Say what happens").max(300, "Keep it under 300 characters").optional(),
  how: textOrNothing(LONG).optional(),
  fails,
  /** Stack's services it uses */
  uses: z.array(id).max(50).optional(),
  /** Where it goes, counted without it: 0 is first */
  at: z.number().int().min(0).optional(),
});

export async function saveProductStep(input: z.input<typeof stepInput>) {
  return runAction(stepInput, input, ({ product, workflow, id, by, newActor, at, uses, ...change }) =>
    changeGuide(product, (guide) =>
      inWorkflow(guide, workflow, ({ steps }) => {
        if (!id && !change.does) return failure(400, "Say what happens", { field: "does" });
        let who = by || undefined;
        if (newActor) {
          const known = guide.actors.find((actor) => actor.name.toLowerCase() === newActor.toLowerCase());
          who = known?.id ?? randomUUID();
          if (!known) guide.actors.push({ id: who, name: newActor });
        }
        if ((!id || who) && !guide.actors.some((actor) => actor.id === who)) return failure(400, "Pick who does it", { field: "by" });
        // Only services there still are
        const used = uses?.filter((service) => guide.services.some((other) => other.id === service));
        const saved = put(steps, id, { ...change, by: who, uses: used }, () => ({ id: randomUUID(), by: who!, does: change.does!, how: null, fails: [], uses: [] }), "Step");
        if (saved.hasError || at === undefined) return saved;
        const [step] = steps.splice(steps.findIndex((other) => other.id === saved.data.id), 1);
        steps.splice(Math.min(at, steps.length), 0, step);
        return saved;
      }),
    ),
  );
}

const onWorkflow = inProduct.extend({ workflow });

export async function deleteProductStep(input: z.input<typeof onWorkflow>) {
  return runAction(onWorkflow, input, ({ product, workflow, id }) => changeGuide(product, (guide) => inWorkflow(guide, workflow, ({ steps }) => take(steps, id, "Step"))));
}
