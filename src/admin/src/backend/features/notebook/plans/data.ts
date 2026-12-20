// What the Plan pages show: every plan, and one plan
import "server-only";
import { plans, products } from "@peyyala/db/peyyala/schema/index";
import { asc } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/session";
import { beside } from "../learn/data";

/** A plan for something that isn't a product */
const NO_PRODUCT = "🧩";

const loadPlans = cache(async () => {
  await requireAdmin();
  const [rows, owners] = await Promise.all([
    db().select().from(plans).orderBy(asc(plans.position), asc(plans.createdAt)),
    db().select({ name: products.name, emoji: products.emoji }).from(products),
  ]);
  /** A plan for a product shows the product's emoji */
  const emojiOf = (owner: string | null) => owners.find(({ name }) => name.toLowerCase() === owner?.trim().toLowerCase())?.emoji ?? NO_PRODUCT;
  return rows.map(({ id, slug, name, live, for: owner, content }) => ({
    id,
    slug,
    name,
    live,
    for: owner,
    emoji: emojiOf(owner),
    users: content.users ?? null,
    url: content.url ?? null,
    repo: content.repo ?? null,
    about: content.about ?? null,
    not: content.not ?? null,
  }));
});

export const getPlans = loadPlans;

export async function getPlan(slug: string) {
  return (await loadPlans()).find((plan) => plan.slug === slug);
}

export async function getPlanOverview(slug: string) {
  const all = await loadPlans();
  const index = all.findIndex((plan) => plan.slug === slug);
  return index < 0 ? undefined : { plan: all[index], ...beside(all, index) };
}

export async function getPlanCounts() {
  const all = await loadPlans();
  return [
    { count: all.length, label: "plans" },
    { count: all.filter(({ live }) => live).length, label: "live" },
  ];
}
