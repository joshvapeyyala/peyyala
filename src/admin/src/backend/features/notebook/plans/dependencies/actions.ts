"use server";

// Saves for a plan's Dependencies. To add one, leave out its id. To change one,
// send its id and only what changed.
import { randomUUID } from "node:crypto";
import { failure } from "@peyyala/api/response";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { id as uuid, textOrNothing } from "@/backend/lib/inputs";
import { put, shortId, take } from "../../products/guide";
import { changePlan } from "../content";
import { DEPENDENCY_KINDS, DEPENDENCY_RUNS } from "../rules";

const plan = uuid;
const inPlan = z.object({ plan, id: shortId });

/** A number as it's typed, like 4,8 or 4.8. Empty is nothing. */
const amount = z
  .string()
  .trim()
  .transform((typed, context) => {
    if (!typed) return null;
    const number = Number(typed.replace(",", "."));
    if (Number.isFinite(number) && number >= 0 && number < 1_000_000) return number;
    context.addIssue({ code: "custom", message: "Write a number, like 4.8" });
    return z.NEVER;
  })
  .optional();

const dependencyInput = z.object({
  plan,
  id: shortId.optional(),
  kind: z.enum(DEPENDENCY_KINDS).optional(),
  name: z.string().trim().min(1, "Give it a name").max(60, "Keep it under 60 characters").optional(),
  does: textOrNothing(600).optional(),
  live: z.boolean().optional(),
  version: textOrNothing(60).optional(),
  cost: textOrNothing(80).optional(),
  url: textOrNothing(200).optional(),
  ifDown: textOrNothing(600).optional(),
  note: textOrNothing(1000).optional(),
  runs: z.enum(DEPENDENCY_RUNS).or(z.literal("").transform(() => null)).optional(),
  kb: amount,
  diskMb: amount,
});

export async function savePlanDependency(input: z.input<typeof dependencyInput>) {
  return runAction(dependencyInput, input, ({ plan, id, ...change }) =>
    changePlan(plan, ({ dependencies }) => {
      if (!id && !change.name) return failure(400, "Give it a name", { field: "name" });
      if (!id && !change.kind) return failure(400, "Pick its kind", { field: "kind" });
      const same = change.name && dependencies.find((other) => other.id !== id && other.name.trim().toLowerCase() === change.name!.toLowerCase());
      if (same) return failure(409, `There's already one called ${same.name}`, { field: "name" });
      const fresh = () => ({ id: randomUUID(), kind: change.kind!, name: change.name!, does: null, live: false, version: null, cost: null, url: null, ifDown: null, note: null, runs: null, kb: null, diskMb: null, apis: [] });
      return put(dependencies, id, change, fresh, "Dependency");
    }),
  );
}

/** Deletes a dependency. Parts of the design built with it, APIs it sent and settings for it no longer say so. */
export async function deletePlanDependency(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) =>
    changePlan(plan, ({ dependencies, parts, apis, settings }) => {
      const deleted = take(dependencies, id, "Dependency");
      if (!deleted.hasError) {
        parts.filter(({ dep }) => dep === id).forEach((part) => (part.dep = null));
        apis.filter(({ sentBy }) => sentBy === id).forEach((api) => (api.sentBy = null));
        settings.filter(({ dep }) => dep === id).forEach((setting) => (setting.dep = null));
      }
      return deleted;
    }),
  );
}
