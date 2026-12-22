// What the Plan pages show: every plan, and one plan
import "server-only";
import { essentials, plans, products, todos } from "@peyyala/db/peyyala/schema/index";
import { asc, inArray } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/session";
import { beside } from "../learn/data";
import { withToFinish as apisToFinish, isWebhook } from "./apis/rules";
import { BUILT_BY_YOU, buildingOf, checksOf, columnsToAdd, startOf } from "./check/rules";
import { canGoDown, withToFinish as dependenciesToFinish } from "./dependencies/rules";
import { withToFinish } from "./design/rules";
import { withToFinish as jobsToFinish } from "./jobs/rules";
import { byKindAndName, inside, pathOf, toFinishOf } from "./folders/rules";
import { withToFinish as settingsToFinish } from "./settings/rules";
import { DEPENDENCY_KINDS, JOB_TRIGGERS } from "./rules";
import { anchorOf, fullContent } from "./rules";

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
      tableGroups: content.tableGroups,
      tables: content.tables,
      apiGroups: content.apiGroups,
      apis: apisToFinish(content.apis),
      jobs: jobsToFinish(content.jobs),
      settings: settingsToFinish(content.settings),
      folders: content.folders,
      /** Its answers to the shared list of essentials */
      essentials: content.essentials,
      /** Each with the parts of the design built with it */
      dependencies: dependenciesToFinish(content.dependencies).map((dependency) => ({
        ...dependency,
        usedBy: content.parts.filter(({ dep }) => dep === dependency.id).map(({ name }) => name),
        settings: content.settings.filter(({ dep }) => dep === dependency.id).map(({ name }) => name),
      })),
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
      tables: tableGroupsOf(found).map(({ id, name, tables }) => ({ id, name, count: tables.length })),
      apis: apiGroupsOf(found).map(({ id, name, apis }) => ({ id, name, count: apis.length })),
      settings: settingGroupsOf(found).map(({ id, name, settings }) => ({ id, name, count: settings.length })),
      essentials: (await essentialGroupsOf(found)).map(({ id, name, items }) => ({ id, name, count: items.length })),
      jobs: Object.fromEntries(JOB_TRIGGERS.map((trigger) => [trigger, found.jobs.filter((job) => job.trigger === trigger).length])) as Record<(typeof JOB_TRIGGERS)[number], number>,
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
    /** Built by at least one API */
    withApi: features.filter(({ apis }) => apis.length).length,
  };
};

/** The APIs a feature can be built by, in their groups, to show and to pick */
const featureApisOf = (found: Loaded) =>
  apiGroupsOf(found).map(({ id, name, apis }) => ({ id, name, apis: apis.map((api) => ({ ...apiLine(api), does: api.does })) }));

export async function getPlanFeatures(slug: string) {
  const found = await findPlan(slug);
  return (
    found && {
      plan: found.plan,
      areas: found.areas,
      apis: featureApisOf(found),
      counts: featureCounts(found),
    }
  );
}

/** One area, or every area when there's no id */
export async function getPlanArea(slug: string, id?: string) {
  const found = await findPlan(slug);
  const area = id ? found?.areas.find((other) => other.id === id) : undefined;
  if (!found || (id && !area)) return;
  return {
    plan: found.plan,
    area,
    areas: found.areas,
    apis: featureApisOf(found),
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

/** The tables a column points to: "user.id" is in user */
const tableOf = (pointsTo: string | null) => pointsTo?.split(".")[0];

/** Each group with its tables, in order; tables in no group come last, under Other */
function tableGroupsOf({ tableGroups, tables }: Loaded) {
  const groups = tableGroups.map((group) => ({ ...group, tables: tables.filter(({ groupId }) => groupId === group.id) }));
  const loose = tables.filter(({ groupId }) => !tableGroups.some(({ id }) => id === groupId));
  return loose.length ? [...groups, { id: "other", name: "Other", hint: "Tables in no group yet", tables: loose }] : groups;
}

/** How far Tables has got */
const tableCounts = ({ tables }: Loaded) => {
  const columns = tables.flatMap((table) => table.columns);
  return {
    tables: tables.length,
    columns: columns.length,
    links: columns.filter(({ pointsTo }) => pointsTo).length,
    live: tables.filter(({ live }) => live).length,
  };
};

/** A table as a card: what one row is, its key, and what it points to */
const tableCard = ({ id, name, about, live, columns }: Loaded["tables"][number]) => ({
  id,
  name,
  about,
  live,
  columns: columns.length,
  keys: columns.filter(({ key }) => key).map(({ name }) => name),
  pointsTo: [...new Set(columns.map(({ pointsTo }) => tableOf(pointsTo)).filter((other): other is string => Boolean(other) && other !== name))],
});

export async function getPlanTables(slug: string) {
  const found = await findPlan(slug);
  return (
    found && {
      plan: found.plan,
      groups: tableGroupsOf(found).map(({ tables, ...group }) => ({ ...group, tables: tables.map(tableCard) })),
      counts: tableCounts(found),
    }
  );
}

/** One table by its name, with what points to it and what its columns can point to */
export async function getPlanTable(slug: string, name: string) {
  const found = await findPlan(slug);
  const order = found ? tableGroupsOf(found).flatMap(({ tables }) => tables) : [];
  const index = order.findIndex((table) => table.name === name);
  if (!found || index < 0) return;
  const table = order[index];
  const named = (other?: { name: string }) => other && { name: other.name };
  return {
    plan: found.plan,
    table,
    card: tableCard(table),
    groups: namesOf(found.tableGroups),
    /** Tables with a column that points here */
    pointedToBy: found.tables.filter((other) => other.id !== table.id && other.columns.some(({ pointsTo }) => tableOf(pointsTo) === table.name)).map(({ name }) => name),
    /** What a column can point to: every key or unique column */
    targets: found.tables.flatMap((other) => other.columns.filter(({ key, unique }) => key || unique).map((column) => `${other.name}.${column.name}`)),
    /** APIs that read or write it */
    usedBy: found.apis.filter(({ reads, writes }) => reads.includes(table.name) || writes.includes(table.name)).map(apiLine),
    /** Jobs that read or write it */
    jobs: found.jobs.filter(({ reads, writes }) => reads.includes(table.name) || writes.includes(table.name)).map(({ id, name }) => ({ id, name })),
    previous: named(order[index - 1]),
    next: named(order[index + 1]),
  };
}

type LoadedApi = Loaded["apis"][number];
/** Enough of an API to name it and link to it */
const apiLine = ({ id, groupId, method, path }: LoadedApi) => ({ id, groupId, method, path });

/** Each group with its APIs, in order; APIs in no group come last, under Other */
function apiGroupsOf({ apiGroups, apis }: Loaded) {
  const groups = apiGroups.map((group) => ({ ...group, apis: apis.filter(({ groupId }) => groupId === group.id) }));
  const loose = apis.filter(({ groupId }) => !apiGroups.some(({ id }) => id === groupId));
  return loose.length ? [...groups, { id: "other", name: "Other", about: "APIs in no group yet", apis: loose }] : groups;
}

/** How far APIs has got */
const apiCounts = ({ apis, apiGroups }: Loaded) => ({
  all: apis.length,
  groups: apiGroups.length,
  live: apis.filter(({ live }) => live).length,
  open: apis.filter(({ who }) => who === "public").length,
  webhooks: apis.filter(isWebhook).length,
  toFinish: apis.filter(({ toFinish }) => toFinish.length).length,
});

export async function getPlanApis(slug: string) {
  const found = await findPlan(slug);
  return found && { plan: found.plan, groups: apiGroupsOf(found), counts: apiCounts(found) };
}

/** What an API's pop-up picks from: its group, and the service that calls it */
const apiChoices = ({ apiGroups, dependencies, settings }: Loaded) => ({
  groups: namesOf(apiGroups),
  services: namesOf(dependencies.filter(({ kind }) => kind === "service")),
  secrets: namesOf(settings.filter(({ secret }) => secret)),
});

/** One group of APIs, with the groups beside it */
export async function getPlanApiGroup(slug: string, id: string) {
  const found = await findPlan(slug);
  const groups = found ? apiGroupsOf(found) : [];
  const index = groups.findIndex((group) => group.id === id);
  if (!found || index < 0) return;
  const named = (other?: { id: string; name: string }) => other && { id: other.id, name: other.name };
  return { plan: found.plan, group: groups[index], choices: apiChoices(found), previous: named(groups[index - 1]), next: named(groups[index + 1]) };
}

/** One API, with what its pop-up can pick from, and the APIs beside it in its group */
export async function getPlanApi(slug: string, group: string, id: string) {
  const found = await findPlan(slug);
  const own = found ? apiGroupsOf(found).find((other) => other.id === group) : undefined;
  const index = own?.apis.findIndex((api) => api.id === id) ?? -1;
  if (!found || !own || index < 0) return;
  const api = own.apis[index];
  return {
    plan: found.plan,
    group: { id: own.id, name: own.name },
    api,
    sentBy: found.dependencies.find((dependency) => dependency.id === api.sentBy)?.name ?? null,
    checkedWith: found.settings.find((setting) => setting.id === api.checkedWith)?.name ?? null,
    /** The features it builds */
    features: featuresOf(found)
      .filter((feature) => feature.apis.includes(api.id))
      .map(({ id, areaId, name, live }) => ({ id, areaId, name, live })),
    choices: apiChoices(found),
    previous: own.apis[index - 1] && apiLine(own.apis[index - 1]),
    next: own.apis[index + 1] && apiLine(own.apis[index + 1]),
    place: { at: index + 1, of: own.apis.length },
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
    tables: tableCounts(all[index]),
    apis: apiCounts(all[index]),
    jobs: jobCounts(all[index]),
    settings: settingCounts(all[index]),
    folders: folderCounts(all[index]),
    essentials: essentialCounts(await essentialGroupsOf(all[index])),
    check: await checkCounts(all[index]),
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

/** How far Jobs has got */
const jobCounts = ({ jobs, apis }: Loaded) => ({
  all: jobs.length,
  live: jobs.filter(({ live }) => live).length,
  toFinish: jobs.filter(({ toFinish }) => toFinish.length).length,
  /** Webhooks are written in APIs; the Jobs page points to them */
  webhooks: apis.filter(isWebhook).length,
});

export async function getPlanJobs(slug: string) {
  const found = await findPlan(slug);
  return found && { plan: found.plan, jobs: found.jobs, counts: jobCounts(found) };
}

/** Settings by group, in the order the groups first come; ones in no group last, under Other */
function settingGroupsOf({ settings }: Loaded) {
  const names = [...new Set(settings.map(({ group }) => group?.trim() || "Other"))].sort((a, b) => Number(a === "Other") - Number(b === "Other"));
  return names.map((name) => ({ id: anchorOf(name), name, settings: settings.filter(({ group }) => (group?.trim() || "Other") === name) }));
}

/** How far Settings has got */
const settingCounts = ({ settings }: Loaded) => ({
  all: settings.length,
  secrets: settings.filter(({ secret }) => secret).length,
  setLive: settings.filter(({ setLive }) => setLive).length,
  toFinish: settings.filter(({ toFinish }) => toFinish.length).length,
});

export async function getPlanSettings(slug: string) {
  const found = await findPlan(slug);
  return (
    found && {
      plan: found.plan,
      groups: settingGroupsOf(found),
      counts: settingCounts(found),
      /** What a setting can be for */
      dependencies: namesOf(found.dependencies),
      /** Webhooks checked with each secret */
      checks: Object.fromEntries(found.settings.map(({ id }) => [id, found.apis.filter(({ checkedWith }) => checkedWith === id).map(({ method, path }) => `${method} ${path}`)])),
    }
  );
}

/** How far Folders has got */
const folderCounts = ({ folders }: Loaded) => ({
  folders: folders.filter(({ folder }) => folder).length,
  files: folders.filter(({ folder }) => !folder).length,
  said: folders.filter((folder) => folder.for).length,
  toFinish: folders.filter((folder) => toFinishOf(folder).length).length,
});

export async function getPlanFolders(slug: string) {
  const found = await findPlan(slug);
  if (!found) return;
  const { folders } = found;
  type Node = (typeof folders)[number] & { path: string; toFinish: string[]; count: number; kids: Node[] };
  const tree = (parent: string | null): Node[] =>
    folders
      .filter((folder) => folder.parent === parent)
      .sort(byKindAndName)
      .map((folder) => ({ ...folder, path: pathOf(folders, folder), toFinish: toFinishOf(folder), count: inside(folders, folder.id).length, kids: tree(folder.id) }));
  const top = tree(null);
  /** Folders in the order the tree shows them, for "In" */
  const flat = (nodes: Node[]): Node[] => nodes.flatMap((node) => [node, ...flat(node.kids)]);
  return {
    plan: found.plan,
    tree: top,
    counts: folderCounts(found),
    places: flat(top)
      .filter(({ folder }) => folder)
      .map(({ id, path }) => ({ id, name: path })),
    /** How many of each a folder can hold */
    holds: { tables: found.tables.length, apis: found.apis.length, jobs: found.jobs.length, settings: found.settings.length },
  };
}

/** The list of essentials, shared by every plan */
const loadEssentials = cache(() =>
  db()
    .select({ id: essentials.id, area: essentials.area, position: essentials.position, name: essentials.name, why: essentials.why, example: essentials.example, level: essentials.level })
    .from(essentials)
    .orderBy(asc(essentials.position), asc(essentials.createdAt)),
);

const NO_ANSWER = { answer: null, how: null, dep: null, note: null, todo: null };

/** The list by group, groups in the order they first come, each essential with the plan's answer */
async function essentialGroupsOf(found: Loaded) {
  const list = await loadEssentials();
  const answers = new Map(found.essentials.map((one) => [one.id, one]));
  const names = [...new Set(list.map(({ area }) => area))];
  return names.map((name) => ({
    id: anchorOf(name),
    name,
    items: list.filter(({ area }) => area === name).map((essential) => ({ ...essential, ...NO_ANSWER, ...answers.get(essential.id), id: essential.id })),
  }));
}

/** How far Essentials has got. Ready for launch: the must-haves that are done or not needed. */
const essentialCounts = (groups: Awaited<ReturnType<typeof essentialGroupsOf>>) => {
  const items = groups.flatMap((group) => group.items);
  const launch = items.filter(({ level }) => level === "launch");
  const said = (answer: string | null) => items.filter((one) => one.answer === answer).length;
  return {
    all: items.length,
    launch: launch.length,
    ready: launch.filter(({ answer }) => answer === "done" || answer === "no").length,
    done: said("done"),
    planned: said("planned"),
    no: said("no"),
    open: said(null),
  };
};

export async function getPlanEssentials(slug: string) {
  const found = await findPlan(slug);
  if (!found) return;
  const groups = await essentialGroupsOf(found);
  const linked = groups.flatMap(({ items }) => items.map(({ todo }) => todo)).filter((todo): todo is string => Boolean(todo));
  const work = linked.length ? await db().select({ id: todos.id, no: todos.no, state: todos.state }).from(todos).where(inArray(todos.id, linked)) : [];
  return {
    plan: found.plan,
    groups,
    counts: essentialCounts(groups),
    /** What an essential can be done with */
    dependencies: namesOf(found.dependencies),
    /** The to-dos answers point to, if they're still in Work */
    work: Object.fromEntries(work.map(({ id, no, state }) => [id, { no, done: state === "done" }])),
  };
}

/** What Check looks at, with this plan's answers to the essentials */
const checkedOf = async (found: Loaded) => ({ ...found, essentials: await essentialGroupsOf(found), folders: found.folders });

/** How far Check has got: things to look at, and how much you build is live */
async function checkCounts(found: Loaded) {
  const checked = await checkedOf(found);
  const built = buildingOf(checked).filter(({ page }) => BUILT_BY_YOU.includes(page));
  return {
    toLook: checksOf(checked).reduce((sum, { items }) => sum + items.length, 0),
    live: built.reduce((sum, { done }) => sum + done, 0),
    all: built.reduce((sum, { all }) => sum + all, 0),
  };
}

/** Every plan, with how far it's planned and what to do first */
export const getPlanStarts = async () => Promise.all((await loadPlans()).map(async (found) => ({ slug: found.plan.slug, name: found.plan.name, ...startOf(await checkedOf(found)) })));

export async function getPlanCheck(slug: string) {
  const found = await findPlan(slug);
  if (!found) return;
  const checked = await checkedOf(found);
  return {
    plan: found.plan,
    checks: checksOf(checked),
    building: buildingOf(checked),
    columns: columnsToAdd(checked),
    counts: { ...(await checkCounts(found)), essentials: essentialCounts(checked.essentials) },
  };
}
