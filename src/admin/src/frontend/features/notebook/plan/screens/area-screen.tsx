// One area of a plan, or every area: everything someone can do there, and
// the APIs that build it
import { Trail } from "../../../../components/frame/trail";
import { PageTitle } from "../../../../components/ui/page-title";
import { FeatureList } from "../components/feature-list";
import type { Area, FeatureApiGroup } from "../features";
import { featuresHref, planHref } from "../links";
import type { Plan } from "../plan";

type AreaScreenProps = {
  plan: Plan;
  /** The one area, or nothing for every area */
  area?: Area;
  areas: Area[];
  apis: FeatureApiGroup[];
};

export function AreaScreen({ plan, area, areas, apis }: AreaScreenProps) {
  const { id, slug, name } = plan;
  const title = area?.name ?? "All features";
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "Features", href: featuresHref(slug) }, { name: title }]} />
      <PageTitle title={title}>{area ? `What someone can do in ${area.name}.` : "Every feature, grouped by area. Open one to see it, or change it."}</PageTitle>
      <FeatureList key={area?.id} plan={{ id, slug, name }} shown={area ? [area] : areas} one={Boolean(area)} areas={areas.map(({ id, name }) => ({ id, name }))} apis={apis} />
    </>
  );
}
