// What Check looks at: what a plan doesn't say yet, and parts that don't fit
// together. Each page's own "to finish" comes along, so the numbers match.
import type { PlanApiWho, PlanColumn } from "@peyyala/db/peyyala/schema/index";
import { isWebhook } from "../apis/rules";
import { pathOf, toFinishOf } from "../folders/rules";

/** One thing to look at: what it's about, where it is, and what's missing */
export type CheckItem = { name: string; /** The page inside the step: an area, a table, a group */ to?: string; /** The thing on that page */ at?: string; /** Its own "to finish" */ why?: string[] };

/** Enough of a plan to check it. Each list comes with its "to finish" where its page has one. */
type Checked = {
  plan: { about: string | null };
  areas: { id: string; items: { name: string; apis: string[] }[] }[];
  design: { parts: { id: string; name: string; toFinish: string[] }[] };
  dependencies: { id: string; name: string; kind: string; live: boolean; toFinish: string[] }[];
  tables: { name: string; live: boolean; columns: PlanColumn[] }[];
  apis: { id: string; groupId: string | null; method: string; path: string; who: PlanApiWho; reads: string[]; writes: string[]; checkedWith: string | null; live: boolean; toFinish: string[] }[];
  jobs: { id: string; name: string; reads: string[]; writes: string[]; live: boolean; toFinish: string[] }[];
  settings: { id: string; name: string; secret: boolean; setLive: boolean; toFinish: string[] }[];
  folders: Parameters<typeof toFinishOf>[0][];
  /** The shared list, with this plan's answers */
  essentials: { id: string; name: string; items: { id: string; name: string; answer: string | null }[] }[];
};

const finishing = <T extends { toFinish: string[] }>(list: T[]) => list.filter(({ toFinish }) => toFinish.length);
const apiName = ({ method, path }: { method: string; path: string }) => `${method} ${path}`;
const apiAt = (api: Checked["apis"][number]) => ({ name: apiName(api), to: api.groupId ?? "other", at: api.id });
/** Browsers get every NEXT_PUBLIC_ setting */
const IN_THE_BROWSER = /^NEXT_PUBLIC_/;

/** Every check, in the order of the pages they open. The pages keep the same ids, in plan/check.ts. */
const CHECKS = [
  { id: "about", page: "", find: ({ plan }: Checked) => (plan.about ? [] : [{ name: "" }]) },
  { id: "featureNoApi", page: "features", find: ({ areas }: Checked) => areas.flatMap(({ id, items }) => items.filter(({ apis }) => !apis.length).map(({ name }) => ({ name, to: id }))) },
  { id: "part", page: "design", find: ({ design }: Checked) => finishing(design.parts).map(({ name, toFinish }) => ({ name, why: toFinish })) },
  { id: "dependency", page: "dependencies", find: ({ dependencies }: Checked) => finishing(dependencies).map(({ id, name, kind, toFinish }) => ({ name, to: kind, at: id, why: toFinish })) },
  { id: "noTables", page: "tables", find: ({ tables }: Checked) => (tables.length ? [] : [{ name: "" }]) },
  { id: "noKey", page: "tables", find: ({ tables }: Checked) => tables.filter(({ columns }) => !columns.some(({ key }) => key)).map(({ name }) => ({ name, to: name })) },
  {
    id: "pointsNowhere",
    page: "tables",
    find: ({ tables }: Checked) =>
      tables.flatMap((table) =>
        table.columns.filter(({ pointsTo }) => pointsTo && !tables.some(({ name }) => name === pointsTo.split(".")[0])).map(({ name, pointsTo }) => ({ name: `${table.name}.${name}`, to: table.name, why: [pointsTo!] })),
      ),
  },
  {
    id: "tableUnused",
    page: "tables",
    find: ({ tables, apis, jobs }: Checked) => {
      const used = new Set([...apis, ...jobs].flatMap(({ reads, writes }) => [...reads, ...writes]));
      return tables.filter(({ name }) => !used.has(name)).map(({ name }) => ({ name, to: name }));
    },
  },
  { id: "api", page: "apis", find: ({ apis }: Checked) => finishing(apis).map((api) => ({ ...apiAt(api), why: api.toFinish })) },
  { id: "webhookOpen", page: "apis", find: ({ apis }: Checked) => apis.filter((api) => isWebhook(api) && !api.checkedWith).map(apiAt) },
  { id: "apiNoTable", page: "apis", find: ({ apis }: Checked) => apis.filter(({ reads, writes }) => !reads.length && !writes.length).map(apiAt) },
  { id: "job", page: "jobs", find: ({ jobs }: Checked) => finishing(jobs).map(({ id, name, toFinish }) => ({ name, at: id, why: toFinish })) },
  { id: "setting", page: "settings", find: ({ settings }: Checked) => finishing(settings).map(({ id, name, toFinish }) => ({ name, at: id, why: toFinish })) },
  { id: "secretInBrowser", page: "settings", find: ({ settings }: Checked) => settings.filter(({ name, secret }) => secret && IN_THE_BROWSER.test(name)).map(({ id, name }) => ({ name, at: id })) },
  {
    id: "folder",
    page: "folders",
    find: ({ folders }: Checked) =>
      folders.flatMap((folder) => {
        const why = toFinishOf(folder);
        return why.length ? [{ name: pathOf(folders, folder), why }] : [];
      }),
  },
  { id: "undecided", page: "essentials", find: ({ essentials }: Checked) => essentials.flatMap(({ id, items }) => items.filter(({ answer }) => !answer).map(({ name }) => ({ name, to: id }))) },
] as const satisfies { id: string; page: string; find: (plan: Checked) => CheckItem[] }[];

export type CheckId = (typeof CHECKS)[number]["id"];

/** Each check that found something, with what it found */
export const checksOf = (plan: Checked) =>
  CHECKS.map(({ id, page, find }) => ({ id: id as CheckId, page: page as string, items: find(plan) as CheckItem[] })).filter(({ items }) => items.length);

/** What to fix first: what isn't safe, then what isn't decided, then the rest in order */
const UNSAFE: CheckId[] = ["secretInBrowser", "webhookOpen"];
const FIX_FIRST: CheckId[] = [...UNSAFE, "undecided"];
const PART_COUNT = new Set(CHECKS.map(({ page }) => page).filter(Boolean)).size;

/** How many parts have nothing left to look at, and where to start on the rest */
export function startOf(plan: Checked) {
  const checks = checksOf(plan);
  const first = FIX_FIRST.map((wanted) => checks.find(({ id }) => id === wanted)).find(Boolean) ?? checks[0];
  return {
    parts: PART_COUNT,
    planned: PART_COUNT - new Set(checks.map(({ page }) => page).filter(Boolean)).size,
    first: first && { id: first.id, count: first.items.length, name: first.items[0].name, unsafe: UNSAFE.includes(first.id) },
  };
}

/** How much of each part is live, and the names of what isn't yet */
export const buildingOf = ({ tables, apis, jobs, dependencies, settings }: Checked) => {
  const part = <T>(page: string, all: T[], on: (one: T) => boolean, name: (one: T) => string) => ({ page, all: all.length, done: all.filter(on).length, left: all.filter((one) => !on(one)).map(name) });
  return [
    part("tables", tables, (table) => table.live && table.columns.every(({ live }) => live), ({ name }) => name),
    part("apis", apis, ({ live }) => live, apiName),
    part("jobs", jobs, ({ live }) => live, ({ name }) => name),
    part("dependencies", dependencies, ({ live }) => live, ({ name }) => name),
    part("settings", settings, ({ setLive }) => setLive, ({ name }) => name),
  ];
};

/** The parts you build yourself; "Live" counts only these */
export const BUILT_BY_YOU = ["tables", "apis", "jobs"];

/** Columns not on the live site yet, table by table */
export const columnsToAdd = ({ tables }: Pick<Checked, "tables">) =>
  tables
    .map(({ name, live, columns }) => ({ name, newTable: !live, columns: columns.filter((column) => !column.live).map(({ id, name, type }) => ({ id, name, type })) }))
    .filter(({ columns }) => columns.length);
