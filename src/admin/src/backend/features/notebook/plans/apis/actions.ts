"use server";

// Saves for a plan's APIs and their groups. To add one, leave out its id. To
// change one, send its id and only what changed.
import { randomUUID } from "node:crypto";
import { failure } from "@peyyala/api/response";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { id as uuid, textOrNothing } from "@/backend/lib/inputs";
import { put, shortId, take } from "../../products/guide";
import { changePlan } from "../content";
import { API_METHODS, API_WHO } from "../rules";

const plan = uuid;
const inPlan = z.object({ plan, id: shortId });
const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
/** Picked from a list, or nothing */
const pickOrNothing = shortId.or(z.literal("").transform(() => null)).nullable().optional();

// ── Groups ──

const groupInput = z.object({
  plan,
  id: shortId.optional(),
  name: z.string().trim().min(1, "Give the group a name").max(60, "Keep it under 60 characters").optional(),
  about: textOrNothing(600).optional(),
});

export async function savePlanApiGroup(input: z.input<typeof groupInput>) {
  return runAction(groupInput, input, ({ plan, id, ...change }) =>
    changePlan(plan, ({ apiGroups }) => {
      if (!id && !change.name) return failure(400, "Give the group a name", { field: "name" });
      const same = change.name && apiGroups.find((other) => other.id !== id && sameName(other.name, change.name!));
      if (same) return failure(409, `There's already a group called ${same.name}`, { field: "name" });
      return put(apiGroups, id, change, () => ({ id: randomUUID(), name: change.name!, about: null }), "Group");
    }),
  );
}

export async function deletePlanApiGroup(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) =>
    changePlan(plan, ({ apiGroups, apis }) => {
      const left = apis.filter(({ groupId }) => groupId === id).length;
      if (left) return failure(409, `It still has ${left === 1 ? "an API" : `${left} APIs`}. Move or delete them first.`);
      return take(apiGroups, id, "Group");
    }),
  );
}

// ── APIs ──

const tableNames = z.array(z.string().trim().min(1).max(63)).max(40).optional();

const apiInput = z.object({
  plan,
  id: shortId.optional(),
  groupId: pickOrNothing,
  method: z.enum(API_METHODS).optional(),
  path: z.string().trim().min(1, "Say its path, or its function").max(160, "Keep it under 160 characters").optional(),
  who: z.enum(API_WHO).optional(),
  does: textOrNothing(1000).optional(),
  reads: tableNames,
  writes: tableNames,
  request: textOrNothing(4000).optional(),
  response: textOrNothing(4000).optional(),
  errors: textOrNothing(2000).optional(),
  live: z.boolean().optional(),
  sentBy: pickOrNothing,
  checkedWith: pickOrNothing,
  event: textOrNothing(200).optional(),
  ifFails: textOrNothing(600).optional(),
});

export async function savePlanApi(input: z.input<typeof apiInput>) {
  return runAction(apiInput, input, ({ plan, id, ...change }) =>
    changePlan(plan, ({ apiGroups, apis, tables, dependencies, settings }) => {
      if (!id && !change.path) return failure(400, "Say its path, or its function", { field: "path" });
      if (change.groupId && !apiGroups.some((group) => group.id === change.groupId)) return failure(400, "That group isn't there any more. Reload the page.", { field: "groupId" });
      if (change.sentBy && !dependencies.some((dependency) => dependency.id === change.sentBy)) return failure(400, "That dependency isn't there any more. Reload the page.", { field: "sentBy" });
      if (change.checkedWith && !settings.some((setting) => setting.id === change.checkedWith && setting.secret)) return failure(400, "Pick one of the plan's secret settings", { field: "checkedWith" });
      const unknown = [...(change.reads ?? []), ...(change.writes ?? [])].find((name) => !tables.some((table) => table.name === name));
      if (unknown) return failure(400, `There's no table called ${unknown}`, { field: "reads" });
      const current = apis.find((api) => api.id === id);
      const method = change.method ?? current?.method ?? "GET";
      const path = change.path ?? current?.path;
      const same = apis.find((other) => other.id !== id && other.method === method && other.path === path);
      if (same) return failure(409, `There's already ${method} ${path}`, { field: "path" });
      const fresh = () => ({ id: randomUUID(), groupId: null, method, path: change.path!, who: "admin" as const, does: null, reads: [], writes: [], request: null, response: null, errors: null, live: false, sentBy: null, checkedWith: null, event: null, ifFails: null });
      return put(apis, id, change, fresh, "API");
    }),
  );
}

export async function deletePlanApi(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) =>
    changePlan(plan, ({ apis, features }) => {
      // Deletes are sent once Undo has gone, so nothing needs putting back
      for (const feature of features) feature.apis = feature.apis.filter((api) => api !== id);
      return take(apis, id, "API");
    }),
  );
}
