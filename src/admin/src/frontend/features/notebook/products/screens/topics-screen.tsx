// A product's topics: every category, with the topics in it and what's left to write
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { CategoryCards } from "../../components/category-cards";
import { StateKey } from "../../components/state-key";
import { AddToPart } from "../components/add-buttons";
import { GROUP_KINDS, keyOf, toCards } from "../groups";
import { productHref } from "../links";
import type { Product } from "../product";
import type { Category } from "../topics";

type TopicsScreenProps = { product: Product; categories: Category[]; counts: { all: number; written: number; gaps: number; questions: number } };

export function TopicsScreen({ product, categories, counts }: TopicsScreenProps) {
  const { id, slug, name } = product;
  const place = { id, slug };
  const numbers = [
    { name: "Categories", count: categories.length },
    { name: "Topics", count: counts.all },
    { name: "Written", count: counts.written, of: `of ${counts.all}` },
    { name: "Gaps", count: counts.gaps, of: "to fill in" },
    { name: "Questions", count: counts.questions },
  ];
  return (
    <>
      <Trail steps={[{ name, href: productHref(slug) }, { name: "Topics" }]} />
      <PageTitle title="Topics">
        Everything about {name}, sorted into categories, so you can answer anyone who asks.
      </PageTitle>
      <Counts counts={numbers} />
      <ActionLine actions={<AddToPart product={place} kind="categories" groups={categories.map(({ id, name }) => ({ id, name }))} />}>
        <StateKey states={keyOf("categories")} />
      </ActionLine>
      <Section title="Categories" aside={categories.length ? plural(categories.length, "category", "categories") : undefined}>
        {categories.length ? <CategoryCards categories={toCards("categories", place, categories)} done="written" items={GROUP_KINDS.categories.items} /> : <Empty>Nothing yet. Add the first category, like Basics.</Empty>}
      </Section>
    </>
  );
}
