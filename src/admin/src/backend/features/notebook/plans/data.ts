// What the Plan pages show: every plan, and one plan
import "server-only";
import { plans, products } from "@peyyala/db/peyyala/schema/index";
import { asc } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/session";
import { beside } from "../learn/data";
import { fullContent } from "./rules";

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
  return rows.map(({ id, slug, name, live, for: owner, content: stored }) => {
    const content = fullContent(stored);
    const features = content.features;
    return {
      plan: {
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
      },
      /** Each area, with its features */
      areas: content.areas.map((area) => {
        const own = features.filter(({ areaId }) => areaId === area.id);
        return {
          ...area,
          items: own,
          done: own.filter(({ live }) => live).length,
        };
      }),
    };
  });
});

type Loaded = Awaited<ReturnType<typeof loadPlans>>[number];
const findPlan = async (slug: string) => (await loadPlans()).find(({ plan }) => plan.slug === slug);
const featuresOf = (found: Loaded) => found.areas.flatMap(({ items }) => items);
const namesOf = (list: { id: string; name: string }[]) => list.map(({ id, name }) => ({ id, name }));

export const getPlans = async () => (await loadPlans()).map(({ plan }) => plan);

export async function getPlan(slug: string) {
  const found = await findPlan(slug);
  return (
    found && {
      plan: found.plan,
      areas: found.areas.map(({ id, name, items }) => ({
        id,
        name,
        count: items.length,
      })),
    }
  );
}

const featureCounts = (found: Loaded) => {
  const features = featuresOf(found);
  return {
    areas: found.areas.length,
    all: features.length,
    live: features.filter(({ live }) => live).length,
  };
};

export async function getPlanFeatures(slug: string) {
  const found = await findPlan(slug);
  return (
    found && {
      plan: found.plan,
      areas: found.areas,
      counts: featureCounts(found),
    }
  );
}

export async function getPlanArea(slug: string, id: string) {
  const found = await findPlan(slug);
  const index = found?.areas.findIndex((area) => area.id === id) ?? -1;
  if (!found || index < 0) return;
  return {
    plan: found.plan,
    area: found.areas[index],
    choices: namesOf(found.areas),
    ...beside(namesOf(found.areas), index),
  };
}

export async function getPlanOverview(slug: string) {
  const all = await loadPlans();
  const index = all.findIndex(({ plan }) => plan.slug === slug);
  if (index < 0) return;
  const { previous, next } = beside(all, index);
  return {
    plan: all[index].plan,
    features: featureCounts(all[index]),
    previous: previous?.plan,
    next: next?.plan,
  };
}

export async function getPlanCounts() {
  const all = await loadPlans();
  return [
    { count: all.length, label: "plans" },
    { count: all.filter(({ plan }) => plan.live).length, label: "live" },
    {
      count: all.reduce((sum, found) => sum + featuresOf(found).length, 0),
      label: "features",
    },
  ];
}
