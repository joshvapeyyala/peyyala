// Learn's first page: your goal, how far you've got, and what to practise and read next
import Link from "next/link";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { SideBySide } from "../../../../components/ui/side-by-side";
import { SummaryCards, type SummaryCard } from "../../../../components/ui/summary-cards";
import { formatDay } from "../../../../lib/format";
import { Note } from "../../components/note";
import { todoCode } from "../../work/links";
import { CategoryProgress } from "../components/progress";
import { RoundCards } from "../components/round-cards";
import { PRACTICE_PAGE, sourceHref, sourceName, topicHref, TOPICS_PAGE, type Source } from "../links";
import { RESULT, TOPIC_STATE, type Result, type ResultCounts, type TopicState } from "../states";

type Topic = { id: string; name: string; oneLine: string | null; state: TopicState };
type Overview = {
  goal: string;
  note: string;
  topics: { all: number; done: number; /** Not tried yet */ fresh: number };
  questions: ResultCounts;
  decisions: ResultCounts;
  /** How many questions today's round asks */
  today: number;
  readNext: Topic[];
  forTodos: { topic: Topic; todos: { no: number; title: string }[] }[];
  categories: { id: string; name: string; counts: ResultCounts }[];
  recent: (Source & { id: string; question: string; result: Result; answeredOn: string })[];
};

/** What to go over again, if anything */
const toGoOver = ({ miss, due }: ResultCounts) => [miss && `${miss} not yet`, due && `${due} due again`].filter(Boolean).join(" · ");

/** How it stands when there's nothing to go over */
const stands = ({ all, new: untried }: ResultCounts, none: string) => (!all ? none : untried ? `${untried} not tried` : "Nothing to go over");

function cardsOf({ topics, questions, decisions }: Overview): SummaryCard[] {
  return [
    { name: "Topics", href: TOPICS_PAGE, count: topics.done, of: `of ${topics.all} you can answer`, fine: !topics.all ? "None yet" : topics.fresh ? `${topics.fresh} not tried` : "All tried" },
    { name: "Questions", href: PRACTICE_PAGE, count: questions.knew, of: `of ${questions.all} you can answer`, needsYou: toGoOver(questions), fine: stands(questions, "None yet") },
    { name: "Your decisions", href: PRACTICE_PAGE, count: decisions.knew, of: `of ${decisions.all} you can explain`, needsYou: toGoOver(decisions), fine: stands(decisions, "None in your log yet") },
  ];
}

export function OverviewScreen({ learn }: { learn: Overview }) {
  const { goal, note, topics, today, readNext, forTodos, categories, decisions, recent } = learn;
  return (
    <>
      <PageTitle title="Learn">
        <Note name="goal" label="Your goal" body={goal} example="Write what you're learning for, e.g. explain the whole stack in an interview" plain />
      </PageTitle>
      <SummaryCards cards={cardsOf(learn)} />
      <Section title="Practise" aside={<Link href={PRACTICE_PAGE}>See all rounds ›</Link>}>
        <RoundCards rounds={[{ id: "today", count: today }]} />
      </Section>

      <div>
        <SideBySide>
          <Section title="Read next" aside={<Link href={TOPICS_PAGE}>See all topics ›</Link>}>
            {readNext.length ? (
              <Rows>
                {readNext.map(({ id, name, oneLine, state }) => (
                  <Row key={id} item={id} title={name} note={oneLine} href={topicHref(id)}>
                    <Pill tone={TOPIC_STATE[state].tone}>{TOPIC_STATE[state].name}</Pill>
                  </Row>
                ))}
              </Rows>
            ) : (
              <Empty>{topics.all ? "Nothing to read up on. Nice." : "No topics yet. Add the first one on Topics."}</Empty>
            )}
          </Section>
          <Section title="For your to-dos">
            {forTodos.length ? (
              <Rows>
                {forTodos.map(({ topic: { id, name }, todos }) => (
                  <Row key={id} item={id} title={name} note={todos.map(({ no, title }) => `${todoCode(no)} ${title}`).join(" · ")} href={topicHref(id)} />
                ))}
              </Rows>
            ) : (
              <Empty>No open to-do needs a topic.</Empty>
            )}
          </Section>
        </SideBySide>
      </div>

      <CategoryProgress categories={categories} decisions={decisions} />

      <Section title="Practised lately">
        {recent.length ? (
          <Rows>
            {recent.map((card) => (
              <Row key={card.id} item={card.id} code={formatDay(card.answeredOn)} title={card.question} note={sourceName(card)} href={sourceHref(card)}>
                <Pill tone={RESULT[card.result].tone}>{RESULT[card.result].name}</Pill>
              </Row>
            ))}
          </Rows>
        ) : (
          <Empty>Nothing practised yet. Start a round above.</Empty>
        )}
      </Section>

      <Section title="My notes">
        <Note name="learn" label="My notes" body={note} example="What you're working towards, what to read next, what an interviewer asked…" />
      </Section>
    </>
  );
}
