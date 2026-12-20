// What the Products pages show: every product, and one product's guide
import "server-only";
import { products } from "@peyyala/db/peyyala/schema/index";
import { asc } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/session";
import { getNote } from "../notes/data";

/** Every product once per request, however many parts of the page ask */
const loadProducts = cache(async () => {
  await requireAdmin();
  const rows = await db().select().from(products).orderBy(asc(products.position), asc(products.createdAt));
  return rows.map(({ id, slug, name, emoji, status, oneLine, guide }) => ({
    id,
    slug,
    name,
    emoji,
    status,
    oneLine,
    // A part nobody has written is empty
    category: guide.category ?? null,
    audience: guide.audience ?? null,
    address: guide.address ?? null,
    url: guide.url ?? null,
    later: guide.later ?? null,
    tools: guide.tools ?? [],
    say: guide.say ?? null,
    checks: guide.checks ?? [],
  }));
});

export const getProducts = loadProducts;

export async function getProduct(slug: string) {
  const all = await loadProducts();
  const index = all.findIndex((product) => product.slug === slug);
  if (index < 0) return;
  return { product: all[index], previous: all[index - 1], next: all[index + 1] };
}

export async function getProductOverview(slug: string) {
  const found = await getProduct(slug);
  return found && { ...found, note: await getNote(`product/${found.product.id}`) };
}

/** For the Sections page */
export async function getProductCounts() {
  const all = await loadProducts();
  return [
    { count: all.length, label: "products" },
    { count: all.filter(({ status }) => status === "live").length, label: "live" },
    { count: all.reduce((sum, { checks }) => sum + checks.length, 0), label: "facts to check" },
  ];
}
