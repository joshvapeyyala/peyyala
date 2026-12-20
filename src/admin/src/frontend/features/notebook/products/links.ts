// Where things in Products are
import type { NavGroup, NavSection } from "../../../components/frame/nav";

export const PRODUCTS_PAGE = "/notebook/products";
export const productHref = (slug: string) => `${PRODUCTS_PAGE}/${slug}`;

export const topicsHref = (slug: string) => `${productHref(slug)}/topics`;
export const topicHref = (slug: string, id: string) => `${topicsHref(slug)}/${id}`;
export const categoryHref = (slug: string, id: string) => `${topicsHref(slug)}/category/${id}`;

export const workflowsHref = (slug: string) => `${productHref(slug)}/workflows`;
export const workflowHref = (slug: string, id: string) => `${workflowsHref(slug)}/${id}`;
export const workflowGroupHref = (slug: string, id: string) => `${workflowsHref(slug)}/group/${id}`;

export const stackHref = (slug: string) => `${productHref(slug)}/stack`;
export const serviceHref = (slug: string, id: string) => `${stackHref(slug)}/${id}`;
export const serviceGroupHref = (slug: string, id: string) => `${stackHref(slug)}/group/${id}`;

/** The pages every product has */
const pages = [
  { id: "", name: "Overview" },
  { id: "topics", name: "Topics" },
  { id: "workflows", name: "Workflows" },
  { id: "stack", name: "Stack" },
  { id: "questions", name: "Questions" },
];
export const findProductPage = (path: string[]) => (path.length === 1 ? pages.find(({ id }) => id === path[0]) : undefined);

/** A product as the side list shows it */
export const productSection = ({ slug, name, emoji }: { slug: string; name: string; emoji: string }): NavSection => ({ id: slug, name, emoji, about: "", icon: "box", pages, inside: [] });

/** What's under its pages in the side list */
type Counted = { id: string; name: string; count: number }[];
type Groups = { categories: Counted; workflowGroups: Counted; serviceGroups: Counted };
export const productGroups = (slug: string, { categories, workflowGroups, serviceGroups }: Groups): Record<string, NavGroup[]> => ({
  [topicsHref(slug)]: categories.map(({ id, name, count }) => ({ name, href: categoryHref(slug, id), count })),
  [workflowsHref(slug)]: workflowGroups.map(({ id, name, count }) => ({ name, href: workflowGroupHref(slug, id), count })),
  [stackHref(slug)]: serviceGroups.map(({ id, name, count }) => ({ name, href: serviceGroupHref(slug, id), count })),
});
