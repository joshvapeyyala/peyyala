// What someone can ask a plan's app to do, group by group
import { Trail } from "../../../../components/frame/trail";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Empty, Section } from "../../../../components/ui/section";
import { CategoryCards, type CategoryCard } from "../../components/category-cards";
import { WHO, type ApiGroup } from "../apis";
import { AddToApis } from "../components/api-forms";
import { itemOf } from "../features";
import { apiGroupHref, apiHref, planHref } from "../links";
import { statusOf, type Plan } from "../plan";

/** Each group's card shows its first few; the rest are on the group's page */
const SHOWN = 3;

/** Not a real group: APIs in none */
const OTHER = "other";

/** How far APIs has got */
export type ApiCounts = { all: number; groups: number; live: number; open: number; webhooks: number; toFinish: number };

const toCards = (plan: Plan, groups: ApiGroup[]): CategoryCard[] =>
  groups.map((group) => ({
    id: itemOf(plan.id, group.id),
    name: group.name,
    hint: null,
    href: apiGroupHref(plan.slug, group.id),
    done: group.apis.filter(({ live }) => live).length,
    topics: group.apis.map((api) => ({
      id: itemOf(plan.id, api.id),
      name: `${api.method} ${api.path}`,
      href: apiHref(plan.slug, api),
      state: statusOf(api.live),
      text: api.toFinish.length ? "To finish" : WHO[api.who],
      needsYou: api.toFinish.length > 0,
    })),
  }));

export function ApisScreen({ plan, groups, counts }: { plan: Plan; groups: ApiGroup[]; counts: ApiCounts }) {
  const { id, slug, name } = plan;
  const real = groups.filter((group) => group.id !== OTHER).map(({ id, name }) => ({ id, name }));
  const numbers = [
    { name: "APIs", count: counts.all, of: `in ${counts.groups} groups` },
    { name: "Live", count: counts.live, of: `of ${counts.all}` },
    { name: "Open to anyone", count: counts.open, of: `and ${counts.webhooks} called by other services` },
    { name: "To finish", count: counts.toFinish, of: counts.toFinish ? "missing something" : "nothing missing" },
  ];
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "APIs" }]} />
      <PageTitle title="APIs">
        Everything someone can ask {name} to do. Each is a method and a path, like GET /api/todos; ACTION is a server action, named by its function. Say who can call it, and which tables it reads and writes, so you can see what each change touches.
      </PageTitle>
      <Counts counts={numbers} />
      <Section title="Groups" action={<AddToApis plan={{ id, slug }} groups={real} first={!groups.length} />}>
        {groups.length ? <CategoryCards categories={toCards(plan, groups)} done="live" items="APIs" max={SHOWN} /> : <Empty>No APIs yet. Add a group first, one for each part of the app, then its APIs.</Empty>}
      </Section>
    </>
  );
}
