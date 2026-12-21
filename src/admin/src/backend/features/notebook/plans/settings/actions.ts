"use server";

// Saves for a plan's Settings. To add one, leave out its id. To change one,
// send its id and only what changed. A secret's value is never kept: only
// where it comes from.
import { randomUUID } from "node:crypto";
import { failure } from "@peyyala/api/response";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { id as uuid, textOrNothing } from "@/backend/lib/inputs";
import { put, shortId, take } from "../../products/guide";
import { changePlan } from "../content";

const plan = uuid;
const inPlan = z.object({ plan, id: shortId });

const settingInput = z.object({
  plan,
  id: shortId.optional(),
  name: z
    .string()
    .trim()
    .min(1, "Give it a name")
    .max(80, "Keep it under 80 characters")
    .regex(/^[A-Z][A-Z0-9_]*$/, "Name it the way the code reads it: capitals, numbers and _, like DATABASE_URL")
    .optional(),
  group: textOrNothing(40).optional(),
  does: textOrNothing(600).optional(),
  secret: z.boolean().optional(),
  setLive: z.boolean().optional(),
  local: textOrNothing(300).optional(),
  liveValue: textOrNothing(300).optional(),
  how: textOrNothing(600).optional(),
  dep: shortId.or(z.literal("").transform(() => null)).nullable().optional(),
  note: textOrNothing(600).optional(),
});

export async function savePlanSetting(input: z.input<typeof settingInput>) {
  return runAction(settingInput, input, ({ plan, id, ...change }) =>
    changePlan(plan, ({ settings, dependencies, apis }) => {
      if (!id && !change.name) return failure(400, "Give it a name", { field: "name" });
      const same = change.name && settings.find((other) => other.id !== id && other.name === change.name);
      if (same) return failure(409, `There's already a setting called ${same.name}`, { field: "name" });
      if (change.dep && !dependencies.some((dependency) => dependency.id === change.dep)) return failure(400, "That dependency isn't there any more. Reload the page.", { field: "dep" });
      const current = settings.find((setting) => setting.id === id);
      const secret = change.secret ?? current?.secret ?? false;
      // A secret's value is never kept, so turning a setting into one forgets its live value.
      // Turning it back stops webhooks being checked with it.
      if (secret) change.liveValue = null;
      if (id && change.secret === false) apis.filter(({ checkedWith }) => checkedWith === id).forEach((api) => (api.checkedWith = null));
      const fresh = () => ({ id: randomUUID(), name: change.name!, group: null, does: null, secret: false, setLive: false, local: null, liveValue: null, how: null, dep: null, note: null });
      return put(settings, id, change, fresh, "Setting");
    }),
  );
}

/** Deletes a setting. Webhooks checked with it no longer are. */
export async function deletePlanSetting(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) =>
    changePlan(plan, ({ settings, apis }) => {
      const deleted = take(settings, id, "Setting");
      if (!deleted.hasError) apis.filter(({ checkedWith }) => checkedWith === id).forEach((api) => (api.checkedWith = null));
      return deleted;
    }),
  );
}
