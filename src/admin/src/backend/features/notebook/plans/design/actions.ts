"use server";

// Saves for a plan's System design: its parts, the arrows between them, its
// flows along the arrows, and its key decisions. To add one, leave out its id.
// To change one, send its id and only what changed.
import { randomUUID } from "node:crypto";
import type { PlanPart } from "@peyyala/db/peyyala/schema/index";
import { failure } from "@peyyala/api/response";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { id as uuid, LONG, textOrNothing } from "@/backend/lib/inputs";
import { inItem, put, shortId, take } from "../../products/guide";
import { changePlan } from "../content";
import { ARROW_HOWS, PART_KINDS, type FullContent } from "../rules";

const plan = uuid;
const inPlan = z.object({ plan, id: shortId });
const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const named = (what: string, max: number) => z.string().trim().min(1, what).max(max, `Keep it under ${max} characters`).optional();

// ── Parts ──

/** Where a part is drawn: on the 10px grid, inside the drawing */
const spot = z
  .number()
  .int()
  .min(0)
  .max(4000)
  .transform((at) => Math.round(at / 10) * 10)
  .optional();

/** Where a new part goes: the first place on a grid of four across that's free */
const PART = { width: 176, height: 58, across: 290, down: 200, columns: 4, gap: 20 };
function freeSpot(parts: PlanPart[]) {
  for (let at = 0; ; at++) {
    const x = 20 + (at % PART.columns) * PART.across;
    const y = 30 + Math.floor(at / PART.columns) * PART.down;
    const taken = parts.some((part) => Math.abs(part.x - x) < PART.width + PART.gap && Math.abs(part.y - y) < PART.height + PART.gap);
    if (!taken) return { x, y };
  }
}

const partInput = z.object({
  plan,
  id: shortId.optional(),
  name: named("Give the part a name", 60),
  kind: z.enum(PART_KINDS).optional(),
  does: textOrNothing(600).optional(),
  tech: textOrNothing(80).optional(),
  ifStops: textOrNothing(300).optional(),
  whenBusy: textOrNothing(300).optional(),
  /** The dependency it's the same as; empty for none */
  dep: shortId.or(z.literal("").transform(() => null)).nullable().optional(),
  x: spot,
  y: spot,
});

export async function savePlanPart(input: z.input<typeof partInput>) {
  return runAction(partInput, input, ({ plan, id, ...change }) =>
    changePlan(plan, ({ parts, dependencies }) => {
      if (!id && !change.name) return failure(400, "Give the part a name", { field: "name" });
      if (change.dep && !dependencies.some((dependency) => dependency.id === change.dep)) return failure(400, "That dependency isn't there any more. Reload the page.", { field: "dep" });
      const same = change.name && parts.find((other) => other.id !== id && sameName(other.name, change.name!));
      if (same) return failure(409, `There's already a part called ${same.name}`, { field: "name" });
      const fresh = (): PlanPart => ({ id: randomUUID(), name: change.name!, kind: "api", ...freeSpot(parts), does: null, tech: null, ifStops: null, whenBusy: null, dep: null });
      return put(parts, id, change, fresh, "Part");
    }),
  );
}

/** Takes these arrows out of every flow */
const dropSteps = (flows: FullContent["flows"], arrows: Set<string>) => flows.forEach((flow) => (flow.steps = flow.steps.filter(({ arrowId }) => !arrows.has(arrowId))));

/** Deletes a part, with its arrows and the flow steps along them */
export async function deletePlanPart(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) =>
    changePlan(plan, (content) => {
      const gone = new Set(content.arrows.filter(({ from, to }) => from === id || to === id).map((arrow) => arrow.id));
      const deleted = take(content.parts, id, "Part");
      if (deleted.hasError) return deleted;
      content.arrows = content.arrows.filter((arrow) => !gone.has(arrow.id));
      dropSteps(content.flows, gone);
      return deleted;
    }),
  );
}

// ── Arrows ──

const arrowInput = z.object({
  plan,
  id: shortId.optional(),
  from: shortId.optional(),
  to: shortId.optional(),
  how: z.enum(ARROW_HOWS).optional(),
  what: textOrNothing(80).optional(),
  note: textOrNothing(300).optional(),
});

export async function savePlanArrow(input: z.input<typeof arrowInput>) {
  return runAction(arrowInput, input, ({ plan, id, ...change }) =>
    changePlan(plan, ({ parts, arrows }) => {
      const now = arrows.find((arrow) => arrow.id === id);
      const from = change.from ?? now?.from;
      const to = change.to ?? now?.to;
      const nameOf = (part?: string) => parts.find((other) => other.id === part)?.name;
      if (!nameOf(from)) return failure(400, "Pick where it starts", { field: "from" });
      if (!nameOf(to)) return failure(400, "Pick where it goes", { field: "to" });
      if (from === to) return failure(400, "It has to go to another part", { field: "to" });
      if (arrows.some((other) => other.id !== id && other.from === from && other.to === to)) return failure(409, `There's already an arrow from ${nameOf(from)} to ${nameOf(to)}`, { field: "to" });
      return put(arrows, id, change, () => ({ id: randomUUID(), from: from!, to: to!, how: "call" as const, what: null, note: null }), "Arrow");
    }),
  );
}

/** Deletes an arrow, and its steps in every flow */
export async function deletePlanArrow(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) =>
    changePlan(plan, ({ arrows, flows }) => {
      const deleted = take(arrows, id, "Arrow");
      if (!deleted.hasError) dropSteps(flows, new Set([id]));
      return deleted;
    }),
  );
}

// ── Flows, and their steps ──

const flowInput = z.object({ plan, id: shortId.optional(), name: named("Give the flow a name", 120) });

export async function savePlanFlow(input: z.input<typeof flowInput>) {
  return runAction(flowInput, input, ({ plan, id, name }) =>
    changePlan(plan, ({ flows }) => {
      if (!id && !name) return failure(400, "Give the flow a name", { field: "name" });
      const same = name && flows.find((other) => other.id !== id && sameName(other.name, name));
      if (same) return failure(409, `There's already a flow called ${same.name}`, { field: "name" });
      return put(flows, id, { name }, () => ({ id: randomUUID(), name: name!, steps: [] }), "Flow");
    }),
  );
}

export async function deletePlanFlow(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) => changePlan(plan, ({ flows }) => take(flows, id, "Flow")));
}

const stepInput = z.object({
  plan,
  flow: shortId,
  id: shortId.optional(),
  arrowId: shortId.optional(),
  say: textOrNothing(300).optional(),
  /** Where it goes, counted without it: 0 is first */
  at: z.number().int().min(0).optional(),
});

export async function savePlanFlowStep(input: z.input<typeof stepInput>) {
  return runAction(stepInput, input, ({ plan, flow, id, at, ...change }) =>
    changePlan(plan, ({ arrows, flows }) =>
      inItem(flows, flow, "Flow", ({ steps }) => {
        if ((!id || change.arrowId) && !arrows.some((arrow) => arrow.id === change.arrowId)) return failure(400, "Pick the arrow it goes along", { field: "arrowId" });
        const saved = put(steps, id, change, () => ({ id: randomUUID(), arrowId: change.arrowId!, say: null }), "Step");
        if (saved.hasError || at === undefined) return saved;
        const [step] = steps.splice(steps.findIndex((other) => other.id === saved.data.id), 1);
        steps.splice(Math.min(at, steps.length), 0, step);
        return saved;
      }),
    ),
  );
}

const onFlow = inPlan.extend({ flow: shortId });

export async function deletePlanFlowStep(input: z.input<typeof onFlow>) {
  return runAction(onFlow, input, ({ plan, flow, id }) => changePlan(plan, ({ flows }) => inItem(flows, flow, "Flow", ({ steps }) => take(steps, id, "Step"))));
}

// ── Key decisions ──

const decisionInput = z.object({
  plan,
  id: shortId.optional(),
  chose: named("Say what you chose", 200),
  why: textOrNothing(LONG).optional(),
  insteadOf: textOrNothing(300).optional(),
});

export async function savePlanDecision(input: z.input<typeof decisionInput>) {
  return runAction(decisionInput, input, ({ plan, id, ...change }) =>
    changePlan(plan, ({ decisions }) => {
      if (!id && !change.chose) return failure(400, "Say what you chose", { field: "chose" });
      return put(decisions, id, change, () => ({ id: randomUUID(), chose: change.chose!, why: null, insteadOf: null }), "Decision");
    }),
  );
}

export async function deletePlanDecision(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) => changePlan(plan, ({ decisions }) => take(decisions, id, "Decision")));
}
