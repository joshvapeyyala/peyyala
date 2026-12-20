// One area of a plan: everything someone can do there
import { Trail } from "../../../../components/frame/trail";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { AddFeature, EditArea, EditFeature } from "../components/feature-forms";
import { featureLook, itemOf, type Area } from "../features";
import { areaHref, featuresHref, planHref } from "../links";
import type { Plan } from "../plan";

type Named = { id: string; name: string };
type AreaScreenProps = { plan: Plan; area: Area; choices: Named[]; previous?: Named; next?: Named };

export function AreaScreen({ plan, area, choices, previous, next }: AreaScreenProps) {
  const { slug } = plan;
  const place = { id: plan.id, slug };
  const { id, name, items, done } = area;
  const beside = (other?: Named) => other && { name: other.name, href: areaHref(slug, other.id) };
  const action = (
    <>
      <EditArea plan={place} area={area} />
      <AddFeature plan={place} areas={choices} areaId={id} />
    </>
  );
  return (
    <>
      <Trail steps={[{ name: plan.name, href: planHref(slug) }, { name: "Features", href: featuresHref(slug) }, { name }]} />
      <PageTitle title={name} action={action}>
        What someone can do in {name}.
      </PageTitle>
      <Section title="Features" aside={items.length ? `${done} of ${items.length} live` : undefined}>
        {items.length ? (
          <Rows>
            {items.map((feature) => {
              const { name, tone, text } = featureLook(feature);
              return (
                <Row key={feature.id} item={itemOf(plan.id, feature.id)} anchor={feature.id} title={feature.name} note={feature.note}>
                  <small>{text}</small>
                  <Pill tone={tone}>{name}</Pill>
                  <EditFeature plan={place} feature={feature} areas={choices} />
                </Row>
              );
            })}
          </Rows>
        ) : (
          <Empty>No features in {name} yet. Use Add feature to put one here.</Empty>
        )}
      </Section>
      <PreviousNext previous={beside(previous)} next={beside(next)} />
    </>
  );
}
