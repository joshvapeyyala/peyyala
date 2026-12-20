// Changing a product's guide: it's one jsonb document, so a save reads it,
// changes it and writes it back, with the row locked meanwhile
import "server-only";
import { failure, success, type ApiResult } from "@peyyala/api/response";
import { products } from "@peyyala/db/peyyala/schema/index";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/backend/lib/db";
import { fullGuide, type FullGuide } from "./rules";

/** Things inside a guide have short ids */
export const shortId = z.string().regex(/^[a-z0-9-]{1,80}$/, "Reload the page and try again");

export type Saved = ApiResult<{ id: string }>;

/** change() edits the guide it gets. It's saved only if that worked. */
export const changeGuide = (productId: string, change: (guide: FullGuide) => Saved) =>
  db().transaction(async (tx): Promise<Saved> => {
    const [row] = await tx.select({ guide: products.guide }).from(products).where(eq(products.id, productId)).for("update");
    if (!row) return failure(404, "Product not found");
    const guide = structuredClone(fullGuide(row.guide));
    const result = change(guide);
    if (!result.hasError) await tx.update(products).set({ guide, updatedAt: new Date() }).where(eq(products.id, productId));
    return result;
  });

/** Only what was sent */
const sent = <T extends object>(change: T) => Object.fromEntries(Object.entries(change).filter(([, value]) => value !== undefined)) as Partial<T>;

/** Adds an item to its list, or changes the one with that id */
export function put<T extends { id: string }>(list: T[], id: string | undefined, change: Partial<Omit<T, "id">>, fresh: () => T, name: string): Saved {
  if (!id) {
    const item = { ...fresh(), ...sent(change) };
    list.push(item);
    return success({ id: item.id }, `${name} saved`);
  }
  const item = list.find((other) => other.id === id);
  if (!item) return failure(404, `${name} not found`);
  Object.assign(item, sent(change));
  return success({ id }, `${name} saved`);
}

export function take(list: { id: string }[], id: string, name: string): Saved {
  const index = list.findIndex((item) => item.id === id);
  if (index < 0) return failure(404, `${name} not found`);
  list.splice(index, 1);
  return success({ id }, `${name} deleted`);
}

/** Runs change() on the item with that id */
export const inItem = <T extends { id: string }>(list: T[], id: string, name: string, change: (item: T) => Saved) => {
  const found = list.find((item) => item.id === id);
  return found ? change(found) : failure(404, `${name} not found`);
};
