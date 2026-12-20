// Where things in Plan are
import type { NavGroup, NavSection } from "../../../components/frame/nav";

export const PLANS_PAGE = "/notebook/plan";
export const planHref = (slug: string) => `${PLANS_PAGE}/${slug}`;

export const featuresHref = (slug: string) => `${planHref(slug)}/features`;
export const areaHref = (slug: string, id: string) => `${featuresHref(slug)}/${id}`;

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

export const findPlanPage = (path: string[]) => (path.length === 1 ? pages.find(({ id }) => id && id === path[0]) : undefined);

/** A plan as the side list shows it */
/** What's under its pages in the side list */
type Counted = { id: string; name: string; count: number }[];
export const planGroups = (slug: string, { areas }: { areas: Counted }): Record<string, NavGroup[]> => ({
  [featuresHref(slug)]: areas.map(({ id, name, count }) => ({ name, href: areaHref(slug, id), count })),
});

export const planSection = ({ slug, name, emoji }: { slug: string; name: string; emoji: string }): NavSection => ({ id: slug, name, emoji, about: "", icon: "grid", pages, inside: [] });
