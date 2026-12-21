"use server";

// Saves for a plan's Jobs. To add one, leave out its id. To change one, send
// its id and only what changed.
import { randomUUID } from "node:crypto";
import { failure } from "@peyyala/api/response";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { id as uuid, textOrNothing } from "@/backend/lib/inputs";
import { put, shortId, take } from "../../products/guide";
import { changePlan } from "../content";
import { JOB_TRIGGERS } from "../rules";

const plan = uuid;
const inPlan = z.object({ plan, id: shortId });
const tableNames = z.array(z.string().trim().min(1).max(63)).max(80).optional();

const jobInput = z.object({
  plan,
  id: shortId.optional(),
  name: z.string().trim().min(1, "Give the job a name").max(80, "Keep it under 80 characters").optional(),
  trigger: z.enum(JOB_TRIGGERS).optional(),
  when: textOrNothing(160).optional(),
  does: textOrNothing(1000).optional(),
  reads: tableNames,
  writes: tableNames,
  ifFails: textOrNothing(600).optional(),
  note: textOrNothing(1000).optional(),
  live: z.boolean().optional(),
});

export async function savePlanJob(input: z.input<typeof jobInput>) {
  return runAction(jobInput, input, ({ plan, id, ...change }) =>
    changePlan(plan, ({ jobs, tables }) => {
      if (!id && !change.name) return failure(400, "Give the job a name", { field: "name" });
      const same = change.name && jobs.find((other) => other.id !== id && other.name.trim().toLowerCase() === change.name!.toLowerCase());
      if (same) return failure(409, `There's already a job called ${same.name}`, { field: "name" });
      const unknown = [...(change.reads ?? []), ...(change.writes ?? [])].find((name) => !tables.some((table) => table.name === name));
      if (unknown) return failure(400, `There's no table called ${unknown}`, { field: "reads" });
      const fresh = () => ({ id: randomUUID(), name: change.name!, trigger: "schedule" as const, when: null, does: null, reads: [], writes: [], ifFails: null, note: null, live: false });
      return put(jobs, id, change, fresh, "Job");
    }),
  );
}

export async function deletePlanJob(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) => changePlan(plan, ({ jobs }) => take(jobs, id, "Job")));
}
