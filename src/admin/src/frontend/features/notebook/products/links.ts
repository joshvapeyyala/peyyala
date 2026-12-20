// Where things in Products are
import type { NavSection } from "../../../components/frame/nav";

export const PRODUCTS_PAGE = "/notebook/products";
export const productHref = (slug: string) => `${PRODUCTS_PAGE}/${slug}`;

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
