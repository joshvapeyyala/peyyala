// Topics: every category, with the topics in it and how you're doing
import Link from "next/link";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { AddCategory } from "../components/category-forms";
import { StateDot } from "../components/state-dot";
import { AddTopic } from "../components/topic-forms";
import { categoryHref, topicHref } from "../links";
import { TOPIC_STATE, type TopicState } from "../states";
import styles from "./topics-screen.module.css";

type QuestionCounts = { all: number; knew: number; due: number; miss: number };
type TopicLine = { id: string; name: string; oneLine: string | null; state: TopicState; counts: QuestionCounts };
export type Category = { id: string; name: string; hint: string | null; topics: TopicLine[]; /** Topics you can answer */ done: number };
type TopicsScreenProps = { categories: Category[]; topicCount: number; questions: QuestionCounts; choices: { id: string; name: string }[] };

/** What needs you first, then how many you know */
function progress({ all, knew, due, miss }: QuestionCounts) {
  if (miss) return { text: `${miss} not yet`, needsYou: true };
  if (due) return { text: `${due} due again`, needsYou: true };
  return { text: all ? `${knew} of ${all}` : "no questions", needsYou: false };
}

function CategoryCard({ category: { id, name, hint, topics, done } }: { category: Category }) {
  return (
    <li className={styles.card} data-item={id}>
      <header>
        <h3>
          <Link href={categoryHref(id)}>{name}</Link>
        </h3>
        {topics.length > 0 && (
          <span>
            {done} of {topics.length} you can answer
          </span>
        )}
      </header>
      {hint && <p>{hint}</p>}
      <progress value={done} max={topics.length || 1} aria-label={`Topics you can answer in ${name}`} />
      {topics.length ? (
        <ul>
          {topics.map((topic) => {
            const { text, needsYou } = progress(topic.counts);
            return (
              <li key={topic.id} data-item={topic.id}>
                <Link href={topicHref(topic.id)}>
                  <StateDot state={TOPIC_STATE[topic.state]} />
                  <span>{topic.name}</span>
                  <small className={needsYou ? styles.needsYou : undefined}>{text}</small>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty>No topics yet.</Empty>
      )}
    </li>
  );
}

export function TopicsScreen({ categories, topicCount, questions, choices }: TopicsScreenProps) {
  const counts = [
    { name: "Categories", count: categories.length },
    { name: "Topics", count: topicCount },
    { name: "Questions", count: questions.all },
    { name: "You can answer", count: questions.knew, of: `of ${questions.all}` },
    { name: "Not yet", count: questions.miss },
  ];
  const action = (
    <>
      <AddCategory first={!categories.length} />
      {categories.length > 0 && <AddTopic categories={choices} />}
    </>
  );
  return (
    <>
      <PageTitle title="Topics" action={action}>
        What each piece is, why we need it and how peyyala uses it, written so you can explain it in an interview.
      </PageTitle>
      <Counts counts={counts} />
      <Section title="Categories" aside={categories.length ? plural(categories.length, "category", "categories") : undefined}>
        {categories.length ? (
          <ul className={styles.cards}>
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </ul>
        ) : (
          <Empty>Nothing to learn yet. Add the first category, like Domains &amp; DNS.</Empty>
        )}
      </Section>
    </>
  );
}
