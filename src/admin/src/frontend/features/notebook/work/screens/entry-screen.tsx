// One log entry: what we did, why, and what else we looked at
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { OnThisPage } from "../../../../components/ui/on-this-page";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty, Section } from "../../../../components/ui/section";
import { formatDate, formatMonth } from "../../../../lib/format";
import type { EntryLine } from "../components/entry-rows";
import { Topics } from "../components/topics";
import { entryHref, monthHref, todoCode, todoHref } from "../links";
import styles from "./entry-screen.module.css";

type Entry = Omit<EntryLine, "todo"> & { category: string; todo?: { no: number; title: string }; what?: string; instead?: string; topics?: string[] };

const PARTS = [
  { id: "what", title: "What we did" },
  { id: "why", title: "Why" },
  { id: "instead", title: "What else we looked at" },
] as const;

const beside = (entry?: EntryLine) => entry && { name: entry.title, href: entryHref(entry.id) };

export function EntryScreen({ entry, newer, older }: { entry: Entry; newer?: EntryLine; older?: EntryLine }) {
  const { day, title, category, todo, topics = [] } = entry;
  const written = PARTS.filter(({ id }) => entry[id]);
  return (
    <>
      <Trail steps={[{ name: formatMonth(day), href: monthHref(day.slice(0, 7)) }, { name: title }]} />
      <PageTitle title={title}>
        {formatDate(day)}
        {todo && (
          <>
            {" · for "}
            <Link href={todoHref(todo.no)} className={styles.todo}>
              {todoCode(todo.no)} {todo.title}
            </Link>
          </>
        )}
      </PageTitle>
      <OnThisPage parts={[...written, { id: "topics", title: "Topics" }]}>
        <div className={styles.facts}>
          <Pill>{category}</Pill>
        </div>
        {written.map(({ id, title }) => (
          <Section key={id} id={id} title={title}>
            <p className={styles.words}>{entry[id]}</p>
          </Section>
        ))}
        <Section id="topics" title="Topics">
          {topics.length ? <Topics topics={topics} /> : <Empty>No topics yet.</Empty>}
        </Section>
        <PreviousNext previous={beside(older)} next={beside(newer)} />
      </OnThisPage>
    </>
  );
}
