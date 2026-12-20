// What people can do with what a plan builds, area by area
import { Trail } from "../../../../components/frame/trail";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { CategoryCards, type CategoryCard } from "../../components/category-cards";
import { AddArea, AddFeature } from "../components/feature-forms";
import { featureLook, itemOf, type Area } from "../features";
import { areaHref, planHref } from "../links";
import type { Plan } from "../plan";

/** Each area card shows its first few; the rest are on the area's page */
const SHOWN = 3;

type FeaturesScreenProps = { plan: Plan; areas: Area[]; counts: { areas: number; all: number; live: number } };

const toCards = (plan: Plan, areas: Area[]): CategoryCard[] =>
  areas.map(({ id, name, items, done }) => ({
    id: itemOf(plan.id, id),
    name,
    hint: null,
    href: areaHref(plan.slug, id),
    done,
    topics: items.map((feature) => {
      const { name, tone, text, needsYou } = featureLook(feature);
      return { id: itemOf(plan.id, feature.id), name: feature.name, href: `${areaHref(plan.slug, id)}#${feature.id}`, state: { name, tone }, text, needsYou };
    }),
  }));

export function FeaturesScreen({ plan, areas, counts }: FeaturesScreenProps) {
  const { id, slug, name } = plan;
  const place = { id, slug };
  const numbers = [
    { name: "Areas", count: counts.areas, of: "parts of it" },
    { name: "Features", count: counts.all, of: "things someone can do" },
    { name: "Live", count: counts.live, of: `of ${counts.all}` },
  ];
  const action = (
    <>
      <AddArea plan={place} first={!areas.length} />
      {areas.length > 0 && <AddFeature plan={place} areas={areas} areaId={areas[0].id} />}
    </>
  );
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "Features" }]} />
      <PageTitle title="Features" action={action}>
        What people can do with {name}, one line each, starting with a verb: &ldquo;Add a to-do&rdquo;, not &ldquo;To-do management&rdquo;. Only the flows it&apos;s meant to have; errors and edge cases go in APIs and Essentials.
      </PageTitle>
      <Counts counts={numbers} />
      <Section title="Areas" aside={areas.length ? plural(areas.length, "area") : undefined}>
        {areas.length ? <CategoryCards categories={toCards(plan, areas)} done="live" items="features" max={SHOWN} /> : <Empty>No areas yet. Add one for each part of it, like Home or Work, then a line for each thing someone can do there.</Empty>}
      </Section>
    </>
  );
}
