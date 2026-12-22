// Topics: every category, with the topics in it and how you're doing
import { ActionLine } from "../../../../components/ui/action-line";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { CategoryCards } from "../../components/category-cards";
import { StateKey } from "../../components/state-key";
import { AddToTopics } from "../components/topic-forms";
import { categoryHref, topicHref } from "../links";
import { TOPIC_STATE, type TopicState } from "../states";

type QuestionCounts = { all: number; knew: number; due: number; miss: number };
type TopicLine = { id: string; name: string; oneLine: string | null; state: TopicState; counts: QuestionCounts };
export type Category = { id: string; name: string; hint: string | null; topics: TopicLine[]; /** Topics you can answer */ done: number };
type TopicsScreenProps = { categories: Category[]; topicCount: number; questions: QuestionCounts; choices: { id: string; name: string }[] };

/** What the dots on the cards mean */
const KEY = [TOPIC_STATE.done, TOPIC_STATE.part, TOPIC_STATE.miss, TOPIC_STATE.new];

/** What needs you first, then how many you know */
function progress({ all, knew, due, miss }: QuestionCounts) {
  if (miss) return { text: `${miss} not yet`, needsYou: true };
  if (due) return { text: `${due} due again`, needsYou: true };
  return { text: all ? `${knew} of ${all}` : "no questions", needsYou: false };
}

const cardOf = ({ id, name, hint, topics, done }: Category) => ({
  id,
  name,
  hint,
  href: categoryHref(id),
  done,
  topics: topics.map(({ id, name, state, counts }) => ({ id, name, href: topicHref(id), state: TOPIC_STATE[state], ...progress(counts) })),
});

export function TopicsScreen({ categories, topicCount, questions, choices }: TopicsScreenProps) {
  const counts = [
    { name: "Categories", count: categories.length },
    { name: "Topics", count: topicCount },
    { name: "Questions", count: questions.all },
    { name: "You can answer", count: questions.knew, of: `of ${questions.all}` },
    { name: "Not yet", count: questions.miss },
  ];
  return (
    <>
      <PageTitle title="Topics">
        What each piece is, why we need it and how peyyala uses it, written so you can explain it in an interview.
      </PageTitle>
      <Counts counts={counts} />
      <ActionLine actions={<AddToTopics categories={choices} />}>
        <StateKey states={KEY} />
      </ActionLine>
      <Section title="Categories" aside={categories.length ? plural(categories.length, "category", "categories") : undefined}>
        {categories.length ? (
          <CategoryCards categories={categories.map(cardOf)} done="you can answer" />
        ) : (
          <Empty>Nothing to learn yet. Add the first category, like Domains &amp; DNS.</Empty>
        )}
      </Section>
    </>
  );
}
