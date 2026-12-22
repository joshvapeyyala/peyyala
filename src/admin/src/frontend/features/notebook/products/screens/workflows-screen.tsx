// A product's workflows: every group, with the workflows in it and what's left to explain
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { CategoryCards } from "../../components/category-cards";
import { StateKey } from "../../components/state-key";
import { AddToPart } from "../components/add-buttons";
import { GROUP_KINDS, keyOf, toCards, type Group } from "../groups";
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
  return (
    <>
      <Trail steps={[{ name, href: productHref(slug) }, { name: "Workflows" }]} />
      <PageTitle title="Workflows">
        How things happen in {name}, step by step: who does what, and what happens behind the scenes.
      </PageTitle>
      <Counts counts={numbers} />
      <ActionLine actions={<AddToPart product={place} kind="workflowGroups" groups={groups.map(({ id, name }) => ({ id, name }))} />}>
        <StateKey states={keyOf("workflowGroups")} />
      </ActionLine>
      <Section title="Groups" aside={groups.length ? plural(groups.length, "group") : undefined}>
        {groups.length ? <CategoryCards categories={toCards("workflowGroups", place, groups)} done="explained" items={GROUP_KINDS.workflowGroups.items} /> : <Empty>Nothing yet. Add the first group, like Accounts.</Empty>}
      </Section>
    </>
  );
}
