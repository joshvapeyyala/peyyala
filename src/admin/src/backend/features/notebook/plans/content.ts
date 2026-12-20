// Changing what's in a plan: it's one jsonb document, so a save reads it,
// changes it and writes it back, with the row locked meanwhile
import "server-only";
import { failure } from "@peyyala/api/response";
import { plans } from "@peyyala/db/peyyala/schema/index";
import { eq } from "drizzle-orm";
import { db } from "@/backend/lib/db";
import type { Saved } from "../products/guide";
import { fullContent, type FullContent } from "./rules";

/** change() edits the content it gets. It's saved only if that worked. */
export const changePlan = (planId: string, change: (content: FullContent) => Saved) =>
  db().transaction(async (tx): Promise<Saved> => {
    const [row] = await tx.select({ content: plans.content }).from(plans).where(eq(plans.id, planId)).for("update");
    if (!row) return failure(404, "Plan not found");
    const content = structuredClone(fullContent(row.content));
    const result = change(content);
    if (!result.hasError) await tx.update(plans).set({ content, updatedAt: new Date() }).where(eq(plans.id, planId));
    return result;
  });
