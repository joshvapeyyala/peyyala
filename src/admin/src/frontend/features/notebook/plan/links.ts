// Where things in Plan are
import type { NavSection } from "../../../components/frame/nav";

export const PLANS_PAGE = "/notebook/plan";
export const planHref = (slug: string) => `${PLANS_PAGE}/${slug}`;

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
export const planSection = ({ slug, name, emoji }: { slug: string; name: string; emoji: string }): NavSection => ({ id: slug, name, emoji, about: "", icon: "grid", pages, inside: [] });
