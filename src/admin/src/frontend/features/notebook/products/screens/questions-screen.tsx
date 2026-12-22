// What people ask about a product, from every topic, sorted by who asks
import { Trail } from "../../../../components/frame/trail";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { CategoryCards } from "../../components/category-cards";
import { AddToPart } from "../components/add-buttons";
import { QuestionSearch } from "../components/question-search";
import { GROUP_KINDS, toCards, type Group } from "../groups";
import { productHref } from "../links";
import type { Product } from "../product";
import type { Named, QuestionLine } from "../topics";

type QuestionsScreenProps = {
  product: Product;
  groups: Group<QuestionLine>[];
  counts: { all: number; groups: number; answered: number; gaps: number; written: number };
  topics: Named[];
};

export function QuestionsScreen({ product, groups, counts, topics }: QuestionsScreenProps) {
  const { id, slug, name } = product;
  const place = { id, slug };
  const numbers = [
    { name: "Questions", count: counts.all },
    { name: "Groups", count: counts.groups, of: "who ask" },
    { name: "Answered", count: counts.answered, of: `of ${counts.all}` },
    { name: "Gaps", count: counts.gaps, of: "to fill in" },
    { name: "You can answer", count: counts.written, of: `of ${counts.all}` },
  ];
  const lines = groups.flatMap((group) => group.items.map(({ id, name, answer, topic }) => ({ id, question: name, answer, asker: group.name, topic: topic.name })));
  return (
    <>
      <Trail steps={[{ name, href: productHref(slug) }, { name: "Questions" }]} />
      <PageTitle title="Questions">
        What people ask about {name}, grouped by who asks. Open one, answer it out loud, then check.
      </PageTitle>
      <Counts counts={numbers} />
      <QuestionSearch slug={slug} questions={lines} action={<AddToPart product={place} kind="askers" groups={groups.map(({ id, name }) => ({ id, name }))} topics={topics} />}>
        <Section title="Who asks" aside={groups.length ? plural(groups.length, "group") : undefined}>
          {groups.length ? <CategoryCards categories={toCards("askers", place, groups)} done="you can answer" items={GROUP_KINDS.askers.items} /> : <Empty>Nothing yet. Add the first group, like Customers.</Empty>}
        </Section>
      </QuestionSearch>
      {!topics.length && <Empty>Every question belongs to a topic. Add a topic first, in Topics.</Empty>}
    </>
  );
}
