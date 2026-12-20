"use server";

// Saves for Products. To add one, leave out its id. To change it, send its id
// and only what changed.
import { failure, success } from "@peyyala/api/response";
import { notes, productStatusEnum, products } from "@peyyala/db/peyyala/schema/index";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { db } from "@/backend/lib/db";
import { id, idOnly, LONG, textOrNothing, title } from "@/backend/lib/inputs";

const line = (max: number) => z.string().trim().min(1).max(max, `Keep each one under ${max} characters`);
const nothing = z.literal("").transform(() => null);

const guideInput = z.object({
  category: textOrNothing(60),
  audience: nothing.or(z.enum(["businesses", "people"])).nullable(),
  address: textOrNothing(120),
  url: nothing.or(z.url({ protocol: /^https?$/, error: "Write the whole link, starting with https://" })).nullable(),
  later: textOrNothing(300),
  tools: z.array(line(60)).max(40, "That's more than 40 tools"),
  say: textOrNothing(LONG),
  checks: z.array(line(300)).max(50, "That's more than 50 facts"),
});
const productInput = guideInput
  .extend({ id, name: title, emoji: z.string().trim().min(1, "Pick an emoji").max(16, "Just one emoji"), status: z.enum(productStatusEnum.enumValues), oneLine: textOrNothing(160) })
  .partial();

/** The product's part of an address: "My App" is my-app */
const slugOf = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Adds a product, or changes its facts or one part of its guide */
export async function saveProduct(input: z.input<typeof productInput>) {
  return runAction(productInput, input, async ({ id, name, emoji, status, oneLine, ...guide }) => {
    if (id) {
      // Only what was sent changes. What's undefined isn't in the JSON.
      const merged = sql`${products.guide} || ${JSON.stringify(guide)}::jsonb`;
      const [saved] = await db().update(products).set({ name, emoji, status, oneLine, guide: merged, updatedAt: new Date() }).where(eq(products.id, id)).returning({ id: products.id, slug: products.slug });
      return saved ? success(saved, "Product saved") : failure(404, "Product not found");
    }
    if (!name) return failure(400, "Give it a name", { field: "name" });
    if (!emoji) return failure(400, "Pick an emoji", { field: "emoji" });
    const slug = slugOf(name);
    if (!slug) return failure(400, "Use some English letters or numbers: they make its address", { field: "name" });
    const [saved] = await db()
      .insert(products)
      .values({ slug, name, emoji, status, oneLine, guide, position: sql`(select coalesce(max(position), 0) + 1 from products)` })
      .onConflictDoNothing({ target: products.slug })
      .returning({ id: products.id, slug: products.slug });
    return saved ? success(saved, "Product saved") : failure(409, `There's already a product at /${slug}`, { field: "name" });
  });
}

/** Deletes a product, its guide and your notes on it */
export async function deleteProduct(input: z.input<typeof idOnly>) {
  return runAction(idOnly, input, async ({ id }) => {
    const deleted = await db().transaction(async (tx) => {
      await tx.delete(notes).where(eq(notes.key, `product/${id}`));
      return tx.delete(products).where(eq(products.id, id)).returning({ id: products.id });
    });
    return deleted.length ? success({ id }, "Product deleted") : failure(404, "Product not found");
  });
}
