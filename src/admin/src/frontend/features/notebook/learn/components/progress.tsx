// How you're doing, a line each: a bar, how many you can answer, and Practise
import Link from "next/link";
import { ButtonLink } from "../../../../components/ui/button";
import { Empty, Section } from "../../../../components/ui/section";
import { StateDot } from "../../components/state-dot";
import { practiceHref, roundHref } from "../links";
import { ROUND } from "../rounds";
import { RESULT, RESULTS, type ResultCounts } from "../states";
import styles from "./progress.module.css";
import { ResultBar } from "./result-bar";

type Line = { name: string; href?: string; /** The round it starts */ practise: string; counts: ResultCounts };

export function Progress({ lines, by, none }: { lines: Line[]; by: string; none: string }) {
  const asked = lines.filter(({ counts }) => counts.all);
  return (
    <Section title="How you're doing" aside={`by ${by}`}>
      {asked.length ? (
        <>
          <p className={styles.key}>
            {RESULTS.map((result) => (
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

/** Every category, then your decisions */
export function CategoryProgress({ categories, decisions }: { categories: { id: string; name: string; counts: ResultCounts }[]; decisions: ResultCounts }) {
  const lines = [
    ...categories.map(({ id, name, counts }) => ({ name, href: practiceHref(id), practise: roundHref("all", { category: id }), counts })),
    { name: ROUND.decisions.name, practise: roundHref("decisions"), counts: decisions },
  ];
  return <Progress lines={lines} by="category" none="No questions yet. Add them on a topic's page." />;
}
