// Where things in Plan are
import type { NavGroup, NavSection } from "../../../components/frame/nav";
import { DEPENDENCY_KINDS, KIND_IDS, type DependencyKind } from "./dependencies";
import { TRIGGER_IDS, TRIGGERS, type Trigger } from "./jobs";

export const PLANS_PAGE = "/notebook/plan";
export const planHref = (slug: string) => `${PLANS_PAGE}/${slug}`;

export const featuresHref = (slug: string) => `${planHref(slug)}/features`;
export const areaHref = (slug: string, id: string) => `${featuresHref(slug)}/${id}`;
/** The page with every area's features. An area's id is never this. */
export const ALL_FEATURES = "all";

export const designHref = (slug: string) => `${planHref(slug)}/design`;
/** The drawing, with a flow picked or not */
export const diagramHref = (slug: string, flow?: string) => `${designHref(slug)}/diagram${flow ? `?flow=${flow}` : ""}`;
export const decisionsHref = (slug: string) => `${designHref(slug)}/decisions`;

export const dependenciesHref = (slug: string) => `${planHref(slug)}/dependencies`;
export const dependencyKindHref = (slug: string, kind: string) => `${dependenciesHref(slug)}/${kind}`;

export const tablesHref = (slug: string) => `${planHref(slug)}/tables`;
/** A table is found by its name */
export const tableHref = (slug: string, name: string) => `${tablesHref(slug)}/${name}`;
/** A group is a part of the Tables page */
export const tableGroupHref = (slug: string, id: string) => `${tablesHref(slug)}#${id}`;

export const apisHref = (slug: string) => `${planHref(slug)}/apis`;
export const apiGroupHref = (slug: string, group: string) => `${apisHref(slug)}/${group}`;
/** An API's page is in its group's; one in no group is in Other */
export const apiHref = (slug: string, { id, groupId }: { id: string; groupId: string | null }) => `${apiGroupHref(slug, groupId ?? "other")}/${id}`;

export const jobsHref = (slug: string) => `${planHref(slug)}/jobs`;
/** Each trigger is a part of the Jobs page */
export const triggerHref = (slug: string, trigger: string) => `${jobsHref(slug)}#${trigger}`;

export const settingsHref = (slug: string) => `${planHref(slug)}/settings`;
/** Each group is a part of the Settings page */
export const settingGroupHref = (slug: string, id: string) => `${settingsHref(slug)}#${id}`;

export const foldersHref = (slug: string) => `${planHref(slug)}/folders`;

export const essentialsHref = (slug: string) => `${planHref(slug)}/essentials`;
/** A group's page, or "all" for every group on one page */
export const essentialGroupHref = (slug: string, group: string) => `${essentialsHref(slug)}/${group}`;
export const ALL_ESSENTIALS = "all";

export const checkHref = (slug: string) => `${planHref(slug)}/check`;

/** The pages every plan has, in the order you write them */
export const pages = [
  { id: "", name: "Overview" },
  { id: "features", name: "Features" },
  { id: "design", name: "System design" },
  { id: "dependencies", name: "Dependencies" },
  { id: "tables", name: "Tables" },
  { id: "apis", name: "APIs" },
  { id: "jobs", name: "Jobs" },
  { id: "settings", name: "Settings" },
  { id: "folders", name: "Folders" },
  { id: "essentials", name: "Essentials" },
  { id: "check", name: "Check" },
];


/** What's under its pages in the side list */
type Counted = { id: string; name: string; count: number }[];
type Groups = { areas: Counted; tables: Counted; apis: Counted; settings: Counted; essentials: Counted; jobs: Record<Trigger, number>; design: { parts: number; decisions: number }; dependencies: Record<DependencyKind, number> };
export const planGroups = (slug: string, { areas, tables, apis, jobs, settings, essentials, design, dependencies }: Groups): Record<string, NavGroup[]> => ({
  [featuresHref(slug)]: [
    ...areas.map(({ id, name, count }) => ({ name, href: areaHref(slug, id), count })),
    ...(areas.length ? [{ name: "All features", href: areaHref(slug, ALL_FEATURES), count: areas.reduce((sum, { count }) => sum + count, 0) }] : []),
  ],
  [designHref(slug)]: [
    { name: "The design", href: diagramHref(slug), count: design.parts },
    { name: "Key decisions", href: decisionsHref(slug), count: design.decisions },
  ],
  [tablesHref(slug)]: tables.map(({ id, name, count }) => ({ name, href: tableGroupHref(slug, id), count })),
  [apisHref(slug)]: apis.map(({ id, name, count }) => ({ name, href: apiGroupHref(slug, id), count })),
  [jobsHref(slug)]: TRIGGER_IDS.map((trigger) => ({ name: TRIGGERS[trigger].name, href: triggerHref(slug, trigger), count: jobs[trigger] })),
  [settingsHref(slug)]: settings.map(({ id, name, count }) => ({ name, href: settingGroupHref(slug, id), count })),
  [essentialsHref(slug)]: essentials.map(({ id, name, count }) => ({ name, href: essentialGroupHref(slug, id), count })),
  [dependenciesHref(slug)]: KIND_IDS.map((kind) => ({ name: DEPENDENCY_KINDS[kind].short, href: dependencyKindHref(slug, kind), count: dependencies[kind] })),
});

export const planSection = ({ slug, name, emoji }: { slug: string; name: string; emoji: string }): NavSection => ({ id: slug, name, emoji, about: "", icon: "grid", pages, inside: [] });
