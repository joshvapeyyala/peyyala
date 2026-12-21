// What the Plan pages show: every plan, and one plan
import "server-only";
import { plans, products } from "@peyyala/db/peyyala/schema/index";
import { asc } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/session";
import { beside } from "../learn/data";
import { canGoDown, withToFinish as dependenciesToFinish } from "./dependencies/rules";
import { withToFinish } from "./design/rules";
import { DEPENDENCY_KINDS } from "./rules";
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
      design: {
        parts: withToFinish(content.parts, content.arrows),
        arrows: content.arrows,
        flows: content.flows,
        decisions: content.decisions,
        /** What a part can say it's the same as */
        dependencies: content.dependencies.map(({ id, name }) => ({ id, name })),
      },
      /** Each with the parts of the design built with it */
      dependencies: dependenciesToFinish(content.dependencies).map((dependency) => ({ ...dependency, usedBy: content.parts.filter(({ dep }) => dep === dependency.id).map(({ name }) => name) })),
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
      design: { parts: found.design.parts.length, decisions: found.design.decisions.length },
      dependencies: Object.fromEntries(DEPENDENCY_KINDS.map((kind) => [kind, found.dependencies.filter((dependency) => dependency.kind === kind).length])) as Record<(typeof DEPENDENCY_KINDS)[number], number>,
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

/** How far the design has got */
const designCounts = ({ design }: Loaded) => ({
  parts: design.parts.length,
  arrows: design.arrows.length,
  flows: design.flows.length,
  decisions: design.decisions.length,
  toFinish: design.parts.filter(({ toFinish }) => toFinish.length).length,
});

/** System design's first page: how far it's got, and a small drawing */
export async function getPlanDesignOverview(slug: string) {
  const found = await findPlan(slug);
  return found && { plan: found.plan, design: found.design, counts: designCounts(found) };
}

/** The drawing, its flows, and the decisions */
export async function getPlanDesign(slug: string) {
  const found = await findPlan(slug);
  return found && { plan: found.plan, design: found.design };
}

/** How far Dependencies has got */
const dependencyCounts = ({ dependencies }: Loaded) => ({
  all: dependencies.length,
  live: dependencies.filter(({ live }) => live).length,
  toFinish: dependencies.filter(({ toFinish }) => toFinish.length).length,
  /** Services and hosting that don't say what breaks when they go down */
  noPlanB: dependencies.filter((dependency) => canGoDown(dependency) && !dependency.ifDown).length,
});

export async function getPlanDependencies(slug: string) {
  const found = await findPlan(slug);
  return found && { plan: found.plan, dependencies: found.dependencies, counts: dependencyCounts(found) };
}

/** One kind's dependencies, and the kinds beside it */
export async function getPlanDependencyKind(slug: string, kind: string) {
  const found = await findPlan(slug);
  const index = DEPENDENCY_KINDS.findIndex((other) => other === kind);
  if (!found || index < 0) return;
  return {
    plan: found.plan,
    kind: DEPENDENCY_KINDS[index],
    dependencies: found.dependencies.filter((dependency) => dependency.kind === kind),
    previous: DEPENDENCY_KINDS[index - 1],
    next: DEPENDENCY_KINDS[index + 1],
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
    design: designCounts(all[index]),
    dependencies: dependencyCounts(all[index]),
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
