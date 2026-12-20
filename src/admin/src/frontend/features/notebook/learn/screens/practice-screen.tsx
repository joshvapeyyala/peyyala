// Practice: the rounds you can start, and how you're doing. Also for one category.
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { ButtonLink } from "../../../../components/ui/button";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { ResultBar } from "../components/result-bar";
import { StateDot } from "../components/state-dot";
import { practiceHref, roundHref, topicHref, type Only } from "../links";
import { ROUND, type RoundId } from "../rounds";
import { RESULT, type Result } from "../states";
import styles from "./practice-screen.module.css";

type Named = { id: string; name: string };
type ResultCounts = { all: number } & Record<Result, number>;
type Rounds = { id: RoundId; count: number }[];
type ProgressLine = { name: string; href?: string; practise: string; counts: ResultCounts };

const COUNTED: Result[] = ["knew", "miss", "due", "new"];

function Start({ counts, rounds, only }: { counts: ResultCounts; rounds: Rounds; only?: Only }) {
  return (
    <>
      <Counts counts={COUNTED.map((result) => ({ name: RESULT[result].name, count: counts[result], of: result === "knew" ? `of ${counts.all}` : undefined }))} />
      <Section title="Start a round">
        <ul className={styles.rounds}>
          {rounds.map(({ id, count }) => {
            const { name, about, none } = ROUND[id];
            return (
              <li key={id} className={count ? undefined : styles.nothing}>
                <h3>{count ? <Link href={roundHref(id, only)}>{name}</Link> : name}</h3>
                <p>{count ? about : none}</p>
                {count > 0 && <b aria-hidden="true">{plural(count, "question")} · Start ›</b>}
              </li>
            );
          })}
        </ul>
      </Section>
    </>
  );
}

function Progress({ lines, by, none }: { lines: ProgressLine[]; by: string; none: string }) {
  const asked = lines.filter(({ counts }) => counts.all);
  return (
    <Section title="How you're doing" aside={`by ${by}`}>
      {asked.length ? (
        <>
          <p className={styles.key}>
            {COUNTED.map((result) => (
              <span key={result}>
                <StateDot state={RESULT[result]} /> {RESULT[result].name}
              </span>
            ))}
          </p>
          <ul className={styles.progress}>
            {asked.map(({ name, href, practise, counts }) => (
              <li key={practise}>
                {href ? <Link href={href}>{name}</Link> : <span>{name}</span>}
                <ResultBar counts={counts} />
                <small>
                  {counts.knew} of {counts.all}
                  {counts.miss > 0 && <b> · {counts.miss} not yet</b>}
                </small>
                <ButtonLink look="small" href={practise} aria-label={`Practise ${name}`}>
                  Practise
                </ButtonLink>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Empty>{none}</Empty>
      )}
    </Section>
  );
}

type PracticeScreenProps = { counts: ResultCounts; rounds: Rounds; categories: (Named & { counts: ResultCounts })[]; decisions: ResultCounts };

export function PracticeScreen({ counts, rounds, categories, decisions }: PracticeScreenProps) {
  const lines = [
    ...categories.map(({ id, name, counts }) => ({ name, href: practiceHref(id), practise: roundHref("all", { category: id }), counts })),
    { name: ROUND.decisions.name, practise: roundHref("decisions"), counts: decisions },
  ];
  return (
    <>
      <PageTitle title="Practice">Short rounds of questions from your topics and your own decisions, so you can explain what you built and why. Your answers are remembered.</PageTitle>
      <Start counts={counts} rounds={rounds} />
      <Progress lines={lines} by="category" none="No questions yet. Add them on a topic's page." />
    </>
  );
}

type CategoryPracticeScreenProps = { category: Named; counts: ResultCounts; rounds: Rounds; topics: (Named & { counts: ResultCounts })[]; previous?: Named; next?: Named };

const beside = (category?: Named) => category && { name: category.name, href: practiceHref(category.id) };

export function CategoryPracticeScreen({ category, counts, rounds, topics, previous, next }: CategoryPracticeScreenProps) {
  const lines = topics.map(({ id, name, counts }) => ({ name, href: topicHref(id), practise: roundHref("all", { topic: id }), counts }));
  return (
    <>
      <Trail steps={[{ name: category.name }]} />
      <PageTitle title={category.name}>Practise just the questions in this category. Your answers count everywhere.</PageTitle>
      <Start counts={counts} rounds={rounds} only={{ category: category.id }} />
      <Progress lines={lines} by="topic" none="No questions in this category yet. Add them on its topics." />
      <PreviousNext previous={beside(previous)} next={beside(next)} />
    </>
  );
}
