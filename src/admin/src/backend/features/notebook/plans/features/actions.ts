"use server";

// Saves for a plan's Features: its areas, and what someone can do in each.
// To add one, leave out its id. To change one, send its id and only what changed.
import { randomUUID } from "node:crypto";
import { failure } from "@peyyala/api/response";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { id as uuid, textOrNothing } from "@/backend/lib/inputs";
import { put, shortId, take } from "../../products/guide";
import { changePlan } from "../content";
import { WHO } from "../rules";

const plan = uuid;
const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const areaInput = z.object({
  plan,
  id: shortId.optional(),
  name: z.string().trim().min(1, "Give the area a name").max(60, "Keep it under 60 characters").optional(),
});
const inPlan = z.object({ plan, id: shortId });

export async function savePlanArea(input: z.input<typeof areaInput>) {
  return runAction(areaInput, input, ({ plan, id, name }) =>
    changePlan(plan, ({ areas }) => {
      if (!id && !name) return failure(400, "Give the area a name", { field: "name" });
      const same = name && areas.find((other) => other.id !== id && sameName(other.name, name));
      if (same) return failure(409, `There's already an area called ${same.name}`, { field: "name" });
      return put(areas, id, { name }, () => ({ id: randomUUID(), name: name! }), "Area");
    }),
  );
}

export async function deletePlanArea(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) =>
    changePlan(plan, ({ areas, features }) => {
      const left = features.filter(({ areaId }) => areaId === id).length;
      if (left) return failure(409, `It still has ${left === 1 ? "a feature" : `${left} features`}. Move or delete them first.`);
      return take(areas, id, "Area");
    }),
  );
}

const featureInput = z.object({
  plan,
  id: shortId.optional(),
  areaId: shortId.optional(),
  name: z.string().trim().min(1, "Say what someone can do").max(200, "Keep it under 200 characters").optional(),
  who: z.enum(Object.keys(WHO) as [keyof typeof WHO, ...(keyof typeof WHO)[]]).optional(),
  live: z.boolean().optional(),
  note: textOrNothing(300).optional(),
  /** The APIs that build it */
  apis: z.array(shortId).max(60).optional(),
});

export async function savePlanFeature(input: z.input<typeof featureInput>) {
  return runAction(featureInput, input, ({ plan, id, areaId, name, who, live, note, apis: builtBy }) =>
    changePlan(plan, ({ areas, features, apis }) => {
      if (!id && !name) return failure(400, "Say what someone can do", { field: "name" });
      if ((!id || areaId) && !areas.some((area) => area.id === areaId)) return failure(400, "Pick its area", { field: "areaId" });
      if (builtBy?.some((api) => !apis.some((other) => other.id === api))) return failure(400, "One of those APIs isn't in this plan any more", { field: "apis" });
      return put(
        features,
        id,
        { areaId, name, who, live, note, apis: builtBy && [...new Set(builtBy)] },
        () => ({
          id: randomUUID(),
          areaId: areaId!,
          name: name!,
          who: "you" as const,
          live: false,
          apis: [],
          note: null,
        }),
        "Feature",
      );
    }),
  );
}

export async function deletePlanFeature(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) => changePlan(plan, ({ features }) => take(features, id, "Feature")));
}
