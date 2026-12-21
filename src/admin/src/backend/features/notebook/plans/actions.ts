"use server";

// Saves for Plan. To add a plan, leave out its id. To change one, send its id
// and only what changed.
import { failure, success } from "@peyyala/api/response";
import { notes, plans } from "@peyyala/db/peyyala/schema/index";
import { eq, like, or, sql } from "drizzle-orm";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { db } from "@/backend/lib/db";
import { id, idOnly, textOrNothing, title } from "@/backend/lib/inputs";
import { slugOf } from "../products/rules";

const contentInput = z.object({
  users: textOrNothing(200),
  url: textOrNothing(200),
  repo: textOrNothing(200),
  about: textOrNothing(1000),
  not: textOrNothing(1000),
});
const planInput = contentInput.extend({ id, name: title, live: z.boolean(), for: textOrNothing(120) }).partial();

/** Adds a plan, or changes its details */
export async function savePlan(input: z.input<typeof planInput>) {
  return runAction(planInput, input, async ({ id, name, live, for: owner, ...content }) => {
    if (id) {
      // Only what was sent changes. What's undefined isn't in the JSON.
      const merged = sql`${plans.content} || ${JSON.stringify(content)}::jsonb`;
      const [saved] = await db().update(plans).set({ name, live, for: owner, content: merged, updatedAt: new Date() }).where(eq(plans.id, id)).returning({ id: plans.id, slug: plans.slug });
      return saved ? success(saved, "Plan saved") : failure(404, "Plan not found");
    }
    if (!name) return failure(400, "Give it a name", { field: "name" });
    const slug = slugOf(name);
    if (!slug) return failure(400, "Use some English letters or numbers: they make its address", { field: "name" });
    const [saved] = await db()
      .insert(plans)
      .values({ slug, name, live, for: owner, content, position: sql`(select coalesce(max(position), 0) + 1 from plans)` })
      .onConflictDoNothing({ target: plans.slug })
      .returning({ id: plans.id, slug: plans.slug });
    return saved ? success(saved, "Plan saved") : failure(409, `There's already a plan at /${slug}`, { field: "name" });
  });
}

/** Deletes a plan, everything in it and your notes on its pages */
export async function deletePlan(input: z.input<typeof idOnly>) {
  return runAction(idOnly, input, async ({ id }) => {
    const deleted = await db().transaction(async (tx) => {
      await tx.delete(notes).where(or(eq(notes.key, `plan/${id}`), like(notes.key, `plan/${id}/%`)));
      return tx.delete(plans).where(eq(plans.id, id)).returning({ id: plans.id });
    });
    return deleted.length ? success({ id }, "Plan deleted") : failure(404, "Plan not found");
  });
}
