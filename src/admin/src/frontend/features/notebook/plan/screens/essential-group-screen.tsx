// One group of essentials, or every group, with the plan's answers
import { Trail } from "../../../../components/frame/trail";
import { PageTitle } from "../../../../components/ui/page-title";
import type { EssentialChoices } from "../components/essential-forms";
import { EssentialList } from "../components/essential-list";
import type { EssentialGroup, WorkLinks } from "../essentials";
import { essentialsHref, planHref } from "../links";
import type { Plan } from "../plan";

type GroupScreenProps = {
  plan: Plan;
  /** The one group, or nothing for every group */
  group?: EssentialGroup;
  groups: EssentialGroup[];
  work: WorkLinks;
} & Pick<EssentialChoices, "dependencies">;

export function EssentialGroupScreen({ plan, group, groups, work, dependencies }: GroupScreenProps) {
  const { id, slug, name } = plan;
  const title = group?.name ?? "All essentials";
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "Essentials", href: essentialsHref(slug) }, { name: title }]} />
      <PageTitle title={title}>{group ? `The ${group.name.toLowerCase()} essentials, and ${name}'s answers.` : "Every essential, group by group. Open one to answer it."}</PageTitle>
      <EssentialList key={group?.id} plan={{ id, slug, name }} groups={group ? [group] : groups} one={Boolean(group)} choices={{ groups: groups.map((other) => other.name), dependencies }} work={work} />
    </>
  );
}
