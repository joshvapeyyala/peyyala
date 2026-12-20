// A product's workflows: every group, with the workflows in it and what's left to explain
import { Trail } from "../../../../components/frame/trail";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { CategoryCards } from "../../components/category-cards";
import { AddGroup } from "../components/group-forms";
import { AddWorkflow } from "../components/workflow-forms";
import { GROUP_KINDS, toCards, type Group } from "../groups";
import { productHref } from "../links";
import type { Product } from "../product";

type WorkflowsScreenProps = { product: Product; groups: Group[]; counts: { all: number; written: number; gaps: number; steps: number } };

export function WorkflowsScreen({ product, groups, counts }: WorkflowsScreenProps) {
  const { id, slug, name } = product;
  const place = { id, slug };
  const numbers = [
    { name: "Workflows", count: counts.all },
    { name: "Steps", count: counts.steps },
    { name: "Explained", count: counts.written, of: `of ${counts.all}` },
    { name: "Gaps", count: counts.gaps, of: "to fill in" },
  ];
  const action = (
    <>
      <AddGroup product={place} kind="workflowGroups" first={!groups.length} />
      {groups.length > 0 && <AddWorkflow product={place} groups={groups.map(({ id, name }) => ({ id, name }))} />}
    </>
  );
  return (
    <>
      <Trail steps={[{ name, href: productHref(slug) }, { name: "Workflows" }]} />
      <PageTitle title="Workflows" action={action}>
        How things happen in {name}, step by step: who does what, and what happens behind the scenes.
      </PageTitle>
      <Counts counts={numbers} />
      <Section title="Groups" aside={groups.length ? plural(groups.length, "group") : undefined}>
        {groups.length ? <CategoryCards categories={toCards("workflowGroups", place, groups)} done="explained" items={GROUP_KINDS.workflowGroups.items} /> : <Empty>Nothing yet. Add the first group, like Accounts.</Empty>}
      </Section>
    </>
  );
}
