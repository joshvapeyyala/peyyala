// A product's topics: every category, with the topics in it and what's left to write
import { Trail } from "../../../../components/frame/trail";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { CategoryCards } from "../../components/category-cards";
import { AddCategory, AddTopic } from "../components/topic-forms";
import { categoryHref, productHref, topicHref } from "../links";
import type { Product } from "../product";
import { itemOf, stateOf, type Category, type Topic } from "../topics";

type TopicsScreenProps = { product: Product; categories: Category[]; counts: { all: number; written: number; gaps: number; questions: number } };

const textFor = ({ state, gaps }: Topic) => (state === "empty" ? "not started" : gaps ? plural(gaps, "gap") : "");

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
  const cards = categories.map(({ id, name, hint, topics, done }) => ({
    id: itemOf(product.id, id),
    name,
    hint,
    href: categoryHref(slug, id),
    done,
    topics: topics.map((topic) => ({ id: itemOf(product.id, topic.id), name: topic.name, href: topicHref(slug, topic.id), state: stateOf(topic), text: textFor(topic), needsYou: topic.gaps > 0 })),
  }));
  const action = (
    <>
      <AddCategory product={place} first={!categories.length} />
      {categories.length > 0 && <AddTopic product={place} categories={categories.map(({ id, name }) => ({ id, name }))} />}
    </>
  );
  return (
    <>
      <Trail steps={[{ name, href: productHref(slug) }, { name: "Topics" }]} />
      <PageTitle title="Topics" action={action}>
        Everything about {name}, sorted into categories, so you can answer anyone who asks.
      </PageTitle>
      <Counts counts={numbers} />
      <Section title="Categories" aside={categories.length ? plural(categories.length, "category", "categories") : undefined}>
        {categories.length ? <CategoryCards categories={cards} done="written" /> : <Empty>Nothing yet. Add the first category, like Basics.</Empty>}
      </Section>
    </>
  );
}
