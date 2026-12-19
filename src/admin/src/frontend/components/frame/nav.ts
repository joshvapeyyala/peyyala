// How an app describes its sections and pages. The breadcrumbs, the side list,
// Ctrl K and the app's own front page are all made from this.
import type { IconName } from "../ui/icon";

/** id is the page's part of the address. A section's first page has none. */
export type NavPage = { id: string; name: string };
export type NavSection = {
  id: string;
  name: string;
  about: string;
  icon: IconName;
  pages: NavPage[];
  /** What its card lists */
  inside: string[];
};

export const sectionHref = (base: string, section: NavSection, page?: NavPage) => [base, section.id, page?.id].filter(Boolean).join("/");

/** The section an address is in, and its page there (none, if it's a deeper one) */
export function findPlace(base: string, sections: NavSection[], pathname: string) {
  const [sectionId, ...rest] = pathname.slice(base.length + 1).split("/");
  const section = sections.find(({ id }) => id === sectionId);
  return { section, page: section?.pages.find(({ id }) => id === rest.join("/")) };
}
