// Where things in Learn are
import type { NavGroup } from "../../../components/frame/nav";

export const TOPICS_PAGE = "/notebook/learn/topics";

export const topicHref = (id: string) => `${TOPICS_PAGE}/${id}`;
export const categoryHref = (id: string) => `${TOPICS_PAGE}/category/${id}`;

/** Learn's groups in the side list */
export const learnGroups = ({ categories }: { categories: { id: string; name: string; count: number }[] }): Record<string, NavGroup[]> => ({
  [TOPICS_PAGE]: categories.map(({ id, name, count }) => ({ name, href: categoryHref(id), count })),
});
