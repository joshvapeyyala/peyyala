// One kind of dependency: a line for each, with what it's for and where it stands
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { AddDependency } from "../components/dependency-forms";
import { OpenDependencies } from "../components/opened";
import { costOrSize, DEPENDENCY_KINDS, type Dependency, type DependencyKind } from "../dependencies";
import { itemOf } from "../features";
import { dependenciesHref, dependencyKindHref, planHref } from "../links";
import { statusOf, type Plan } from "../plan";

/** Its version, and its size or cost, in one line */
export const dependencyLine = (dependency: Dependency) => [dependency.version, costOrSize(dependency)].filter(Boolean).join(" · ");

type KindScreenProps = { plan: Plan; kind: DependencyKind; dependencies: Dependency[]; previous?: DependencyKind; next?: DependencyKind };

export function DependencyKindScreen({ plan, kind, dependencies, previous, next }: KindScreenProps) {
  const { id, slug, name } = plan;
  const place = { id, slug };
  const { name: title, short, about, examples } = DEPENDENCY_KINDS[kind];
  const live = dependencies.filter((dependency) => dependency.live).length;
  const beside = (other?: DependencyKind) => other && { name: DEPENDENCY_KINDS[other].name, href: dependencyKindHref(slug, other) };
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "Dependencies", href: dependenciesHref(slug) }, { name: short }]} />
      <PageTitle title={title}>
        {about}, like {examples}.
      </PageTitle>
      <ActionLine actions={<AddDependency plan={place} kind={kind} />}>{plural(dependencies.length, "dependency", "dependencies")}</ActionLine>
      <Section title="Dependencies" aside={dependencies.length ? `${live} of ${dependencies.length} live` : undefined}>
        {dependencies.length ? (
          <OpenDependencies plan={place} dependencies={dependencies}>
            <Rows>
              {dependencies.map((dependency) => {
                const status = statusOf(dependency.live);
                const line = dependencyLine(dependency);
                return (
                  <Row key={dependency.id} item={itemOf(id, dependency.id)} anchor={dependency.id} opens={dependency.id} title={dependency.name} note={dependency.does ?? "What it's for isn't written yet"}>
                    {line && <small>{line}</small>}
                    {dependency.toFinish.length > 0 && (
                      <span title={`To finish: ${dependency.toFinish.join(", ")}`}>
                        <Pill tone="warn">To finish</Pill>
                      </span>
                    )}
                    <Pill tone={status.tone}>{status.name}</Pill>
                  </Row>
                );
              })}
            </Rows>
          </OpenDependencies>
        ) : (
          <Empty>
            None yet. {about}, like {examples}. Use Add dependency to put one here.
          </Empty>
        )}
      </Section>
      <PreviousNext previous={beside(previous)} next={beside(next)} />
    </>
  );
}
