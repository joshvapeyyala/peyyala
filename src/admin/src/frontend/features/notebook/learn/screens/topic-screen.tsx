// One topic: what it is, how to say it, questions to check yourself, and where it came up
import Link from "next/link";
import type { ReactNode } from "react";
import { Trail } from "../../../../components/frame/trail";
import { ButtonLink } from "../../../../components/ui/button";
import { Icon } from "../../../../components/ui/icon";
import { OnThisPage } from "../../../../components/ui/on-this-page";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { Words } from "../../../../components/ui/words";
import { formatDay } from "../../../../lib/format";
import { Note } from "../../components/note";
import { Topics } from "../../components/topics";
import { entryHref, todoCode, todoHref } from "../../work/links";
import { AddQuestion, Questions, type Question } from "../components/questions";
import { EditRelated, EditTopic, EditTopicPart, type EditableTopic } from "../components/topic-forms";
import { categoryHref, roundHref, topicHref } from "../links";
import { TOPIC_STATE, type TopicState } from "../states";
import { isWritten, TOPIC_PARTS, type TopicWords } from "../topic-parts";
import styles from "./topic-screen.module.css";

type Named = { id: string; name: string };
type TopicScreenProps = {
  topic: EditableTopic & { questions: Question[]; state: TopicState; counts: { all: number; knew: number } };
  category: Named;
  note: string;
  related: Named[];
  /** Open to-dos and log entries about it */
  cameUp: { todos: { id: string; no: number; title: string }[]; entries: { id: string; day: string; title: string }[] };
  choices: { categories: Named[]; related: { name: string; options: Named[] }[] };
  previous?: Named;
  next?: Named;
};
type PagePart = { id: string; title: string; aside?: ReactNode; action?: ReactNode; body: ReactNode };

const beside = (topic?: Named) => topic && { name: topic.name, href: topicHref(topic.id) };

function Written({ topic, part }: { topic: TopicWords; part: (typeof TOPIC_PARTS)[number] }) {
  if (part.id === "terms") {
    return (
      <dl className={styles.terms}>
        {topic.terms.map(({ term, meaning }, i) => (
          <div key={i}>
            <dt>{term}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
    );
  }
  const text = topic[part.id] ?? "";
  if (part.look === "code") return <pre className={styles.code}>{text}</pre>;
  if (part.look === "words") return <Words>{text}</Words>;
  return (
    <blockquote className={styles.quote}>
      <Words>{text}</Words>
    </blockquote>
  );
}

export function TopicScreen({ topic, category, note, related, cameUp, choices, previous, next }: TopicScreenProps) {
  const { id, name, oneLine, questions, state, counts } = topic;
  const { todos, entries } = cameUp;
  const unwritten = TOPIC_PARTS.filter((part) => !isWritten(topic, part.id));

  const parts: PagePart[] = TOPIC_PARTS.filter((part) => isWritten(topic, part.id)).map((part) => ({
    id: part.id,
    title: part.title,
    action: <EditTopicPart topic={topic} part={part.id} />,
    body: <Written topic={topic} part={part} />,
  }));
  if (unwritten.length) {
    const buttons = unwritten.map((part) => <EditTopicPart key={part.id} topic={topic} part={part.id} />);
    parts.push({ id: "unwritten", title: "Still to write", body: <div className={styles.unwritten}>{buttons}</div> });
  }
  parts.push({
    id: "questions",
    title: "Check yourself",
    aside: counts.all ? `${counts.knew} of ${counts.all} you can answer` : undefined,
    action: <AddQuestion topicId={id} />,
    body: questions.length ? (
      <>
        <p className={styles.hint}>Answer out loud first, then show the answer.</p>
        <Questions questions={questions} />
      </>
    ) : (
      <Empty>No questions yet.</Empty>
    ),
  });
  if (todos.length || entries.length) {
    const body = (
      <Rows>
        {todos.map((todo) => (
          <Row key={todo.id} item={todo.id} code={todoCode(todo.no)} title={todo.title} href={todoHref(todo.no)}>
            To do
          </Row>
        ))}
        {entries.map((entry) => (
          <Row key={entry.id} item={entry.id} code={formatDay(entry.day)} title={entry.title} href={entryHref(entry.id)}>
            Log
          </Row>
        ))}
      </Rows>
    );
    parts.push({ id: "came-up", title: "Where it came up", body });
  }
  parts.push(
    { id: "related", title: "Related", action: <EditRelated topic={topic} groups={choices.related} />, body: related.length ? <Topics topics={related} /> : <Empty>No related topics yet.</Empty> },
    { id: "notes", title: "My notes", body: <Note key={id} name={`topic/${id}`} label="My notes" body={note} example="How you'd explain it, what tripped you up, what to read next…" /> },
  );

  const action = (
    <>
      <EditTopic topic={topic} categories={choices.categories} />
      {questions.length > 0 && (
        <ButtonLink look="main" href={roundHref("all", { topic: id })}>
          <Icon name="play" /> Practise
        </ButtonLink>
      )}
    </>
  );

  return (
    <>
      <Trail steps={[{ name: category.name, href: categoryHref(category.id) }, { name }]} />
      <PageTitle title={name} action={action}>
        {oneLine}
      </PageTitle>
      <OnThisPage parts={parts.map(({ id, title }) => ({ id, title }))}>
        <div className={styles.facts}>
          <Link href={categoryHref(category.id)}>{category.name}</Link>
          <Pill tone={TOPIC_STATE[state].tone}>{TOPIC_STATE[state].name}</Pill>
        </div>
        {parts.map(({ id, title, aside, action, body }) => (
          <Section key={id} id={id} title={title} aside={aside} action={action}>
            {body}
          </Section>
        ))}
        <PreviousNext previous={beside(previous)} next={beside(next)} />
      </OnThisPage>
    </>
  );
}
