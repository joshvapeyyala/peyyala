// What a plan relies on that someone else makes or runs, kind by kind
import { Trail } from "../../../../components/frame/trail";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Section } from "../../../../components/ui/section";
import { CategoryCards, type CategoryCard } from "../../components/category-cards";
import { AddDependency } from "../components/dependency-forms";
import { DEPENDENCY_KINDS, KIND_IDS, type Dependency } from "../dependencies";
import { itemOf } from "../features";
import { dependencyKindHref, planHref } from "../links";
import { statusOf, type Plan } from "../plan";

/** Each kind's card shows its first few; the rest are on the kind's page */
const SHOWN = 3;

type DependenciesScreenProps = { plan: Plan; dependencies: Dependency[]; counts: DependencyCounts };

/** How far Dependencies has got */
export type DependencyCounts = { all: number; live: number; toFinish: number; noPlanB: number };

const toCards = (plan: Plan, dependencies: Dependency[]): CategoryCard[] =>
  KIND_IDS.map((kind) => {
    const own = dependencies.filter((dependency) => dependency.kind === kind);
    const href = dependencyKindHref(plan.slug, kind);
    return {
      id: itemOf(plan.id, kind),
      name: DEPENDENCY_KINDS[kind].name,
      hint: DEPENDENCY_KINDS[kind].about,
      href,
      done: own.filter(({ live }) => live).length,
      topics: own.map((dependency) => ({
        id: itemOf(plan.id, dependency.id),
        name: dependency.name,
        href: `${href}#${dependency.id}`,
        state: statusOf(dependency.live),
        text: dependency.toFinish.length ? "To finish" : (dependency.version ?? ""),
        needsYou: dependency.toFinish.length > 0,
      })),
    };
  });

export function DependenciesScreen({ plan, dependencies, counts }: DependenciesScreenProps) {
  const { id, slug, name } = plan;
  const { noPlanB } = counts;
  const numbers = [
    { name: "Dependencies", count: counts.all, of: "made or run by someone else" },
    { name: "Live", count: counts.live, of: `of ${counts.all}` },
    { name: "No plan B", count: noPlanB, of: noPlanB ? "services or hosting that don't say what breaks" : "every service says what breaks" },
    { name: "To finish", count: counts.toFinish, of: counts.toFinish ? "missing something" : "nothing missing" },
  ];
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "Dependencies" }]} />
      <PageTitle title="Dependencies" action={<AddDependency plan={{ id, slug }} kind="library" first={!dependencies.length} />}>
        Everything {name} relies on that someone else makes or runs. Say what each one is for. For a service or hosting, say what breaks if it goes down: that&apos;s your plan B. Mark it Live once the live site uses it.
      </PageTitle>
      <Counts counts={numbers} />
      <Section title="Kinds">
        <CategoryCards categories={toCards(plan, dependencies)} done="live" items="dependencies" max={SHOWN} />
      </Section>
    </>
  );
}

