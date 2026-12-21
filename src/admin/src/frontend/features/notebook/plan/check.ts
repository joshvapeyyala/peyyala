// Check, as its page says it: the words for each check, where its Fix opens,
// and the parts that can be live
import { plural } from "../../../lib/format";
import {
  ALL_ESSENTIALS,
  apiHref,
  apisHref,
  areaHref,
  dependenciesHref,
  dependencyKindHref,
  diagramHref,
  essentialGroupHref,
  featuresHref,
  foldersHref,
  jobsHref,
  planHref,
  settingsHref,
  tableHref,
  tablesHref,
} from "./links";

/** The checks the backend makes, in plan/check/rules.ts */
export type CheckId =
  | "about"
  | "featureNoApi"
  | "part"
  | "dependency"
  | "noTables"
  | "noKey"
  | "pointsNowhere"
  | "tableUnused"
  | "api"
  | "webhookOpen"
  | "apiNoTable"
  | "job"
  | "setting"
  | "secretInBrowser"
  | "folder"
  | "undecided";
export type CheckItem = { name: string; to?: string; at?: string; why?: string[] };
export type Check = { id: CheckId; page: string; items: CheckItem[] };
export type Building = { page: string; all: number; done: number; left: string[] };
export type ColumnsToAdd = { name: string; newTable: boolean; columns: { id: string; name: string; type: string }[] }[];
export type CheckCounts = { toLook: number; live: number; all: number; essentials: { launch: number; ready: number } };

const why = ({ why }: CheckItem) => why?.join(", ") ?? "";

/** What each check says about one thing, and about many at once */
export const CHECK_WORDS: Record<CheckId, { one: (item: CheckItem) => string; many: (count: number) => string }> = {
  about: { one: () => "The plan doesn't say what it does yet.", many: () => "" },
  featureNoApi: { one: ({ name }) => `${name} has no API to build it yet.`, many: (n) => `${plural(n, "feature")} have no API to build them yet.` },
  part: { one: (item) => `${item.name}: ${why(item)}.`, many: (n) => `${plural(n, "part")} of the design to finish.` },
  dependency: { one: (item) => `${item.name}: ${why(item)}.`, many: (n) => `${plural(n, "dependency", "dependencies")} to finish: what each is for, and what happens if it goes down.` },
  noTables: { one: () => "There are no tables yet.", many: () => "" },
  noKey: { one: ({ name }) => `${name} has no key column.`, many: (n) => `${plural(n, "table")} have no key column.` },
  pointsNowhere: { one: (item) => `${item.name} points to ${why(item)}, which isn't a table here.`, many: (n) => `${plural(n, "column")} point to tables that aren't here.` },
  tableUnused: { one: ({ name }) => `No API or job reads or writes ${name}.`, many: (n) => `${plural(n, "table")} that no API or job reads or writes.` },
  api: { one: (item) => `${item.name}: ${why(item)}.`, many: (n) => `${plural(n, "API")} to finish.` },
  webhookOpen: { one: ({ name }) => `Webhook ${name} isn't checked: anyone who finds the address could call it.`, many: (n) => `${plural(n, "webhook")} aren't checked: anyone who finds an address could call one.` },
  apiNoTable: { one: ({ name }) => `${name} doesn't touch any table.`, many: (n) => `${plural(n, "API")} don't touch any table.` },
  job: { one: (item) => `${item.name}: ${why(item)}.`, many: (n) => `${plural(n, "job")} to finish.` },
  setting: { one: (item) => `${item.name}: ${why(item)}.`, many: (n) => `${plural(n, "setting")} to finish.` },
  secretInBrowser: { one: ({ name }) => `${name} is a secret, but NEXT_PUBLIC_ puts it in every visitor's browser.`, many: (n) => `${plural(n, "secret")} start with NEXT_PUBLIC_, which puts them in every visitor's browser.` },
  folder: { one: (item) => `${item.name}: ${why(item)}.`, many: (n) => `${plural(n, "folder or file", "folders and files")} don't say what they're for.` },
  undecided: { one: ({ name }) => `${name} isn't decided yet: done, planned or not needed?`, many: (n) => `${plural(n, "essential")} aren't decided yet: done, planned or not needed?` },
};

/** Where Fix opens, step by step. With no item, the step's own page. */
export const CHECK_LINKS: Record<string, (slug: string, item?: CheckItem) => string> = {
  "": (slug) => planHref(slug),
  features: (slug, item) => (item?.to ? areaHref(slug, item.to) : featuresHref(slug)),
  design: (slug) => diagramHref(slug),
  dependencies: (slug, item) => (item?.to ? `${dependencyKindHref(slug, item.to)}#${item.at}` : dependenciesHref(slug)),
  tables: (slug, item) => (item?.to ? tableHref(slug, item.to) : tablesHref(slug)),
  apis: (slug, item) => (item?.at ? apiHref(slug, { id: item.at, groupId: item.to ?? null }) : apisHref(slug)),
  jobs: (slug, item) => `${jobsHref(slug)}${item?.at ? `#${item.at}` : ""}`,
  settings: (slug, item) => `${settingsHref(slug)}${item?.at ? `#${item.at}` : ""}`,
  folders: (slug) => foldersHref(slug),
  essentials: (slug, item) => essentialGroupHref(slug, item?.to ?? ALL_ESSENTIALS),
};

/** More than this, and a check is one line for them all */
const FOLD = 3;

/** A check's lines: one each, or one for them all */
export const linesOf = (slug: string, { id, page, items }: Check) =>
  items.length > FOLD
    ? [{ key: id, says: CHECK_WORDS[id].many(items.length), href: CHECK_LINKS[page](slug) }]
    : items.map((item, index) => ({ key: `${id}-${index}`, says: CHECK_WORDS[id].one(item), href: CHECK_LINKS[page](slug, item) }));

/** How each part that can be live is said */
export const BUILDING: Record<string, { name: string; one: string; many?: string; word: string }> = {
  tables: { name: "Tables", one: "table", word: "live" },
  apis: { name: "APIs", one: "API", word: "live" },
  jobs: { name: "Jobs", one: "job", word: "live" },
  dependencies: { name: "Dependencies", one: "dependency", many: "dependencies", word: "live" },
  settings: { name: "Settings", one: "setting", word: "set on the server" },
};
