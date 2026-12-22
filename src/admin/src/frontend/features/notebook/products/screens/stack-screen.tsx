// What a product runs on: every group, with its services and where each stands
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

type StackScreenProps = { product: Product; groups: Group[]; counts: { all: number; written: number; changing: number; gaps: number; todos: number } };

export function StackScreen({ product, groups, counts }: StackScreenProps) {
  const { id, slug, name } = product;
  const place = { id, slug };
  const numbers = [
    { name: "Services", count: counts.all },
    { name: "In use", count: counts.written, of: `of ${counts.all}` },
    { name: "Changing", count: counts.changing, of: "soon" },
    { name: "To find out", count: counts.gaps },
    { name: "To-dos", count: counts.todos, of: "open" },
  ];
  return (
    <>
      <Trail steps={[{ name, href: productHref(slug) }, { name: "Stack" }]} />
      <PageTitle title="Stack">
        What {name} runs on, sorted into groups: what&apos;s in use today, what&apos;s changing, and what&apos;s still to find out.
      </PageTitle>
      <Counts counts={numbers} />
      <ActionLine actions={<AddToPart product={place} kind="serviceGroups" groups={groups.map(({ id, name }) => ({ id, name }))} />}>
        <StateKey states={keyOf("serviceGroups")} />
      </ActionLine>
      <Section title="Groups" aside={groups.length ? plural(groups.length, "group") : undefined}>
        {groups.length ? <CategoryCards categories={toCards("serviceGroups", place, groups)} done="in use" items={GROUP_KINDS.serviceGroups.items} /> : <Empty>Nothing yet. Add the first group, like Email.</Empty>}
      </Section>
    </>
  );
}
