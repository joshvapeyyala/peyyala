// One log entry: what we did, why, and what else we looked at
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { ButtonLink } from "../../../../components/ui/button";
import { Icon } from "../../../../components/ui/icon";
import { OnThisPage } from "../../../../components/ui/on-this-page";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty, Section } from "../../../../components/ui/section";
import { Words } from "../../../../components/ui/words";
import { formatDate, formatMonth } from "../../../../lib/format";
import { Note } from "../../components/note";
import { Topics, type TopicLink } from "../../components/topics";
import { roundHref } from "../../learn/links";
import type { Choices } from "../choices";
import { AddToEntry, EditEntry, type EditableEntry } from "../components/entry-forms";
import type { EntryLine } from "../components/entry-rows";
import { ENTRY_PARTS } from "../entry-parts";
import { entryHref, monthHref, todoCode, todoHref } from "../links";
import styles from "./entry-screen.module.css";

type Entry = EditableEntry & { category?: string; topicLinks: TopicLink[]; todo?: { no: number; title: string } };

const beside = (entry?: EntryLine) => entry && { name: entry.title, href: entryHref(entry.id) };

export function EntryScreen({ entry, note, choices, newer, older }: { entry: Entry; note: string; choices: Choices; newer?: EntryLine; older?: EntryLine }) {
  const { id, day, title, category, todo, topicLinks } = entry;
  const written = ENTRY_PARTS.filter((part) => entry[part.id]);
  const parts = [
    ...written.map(({ id, title }) => ({ id, title, body: <Words>{entry[id]!}</Words> })),
    { id: "topics", title: "Topics", body: topicLinks.length ? <Topics topics={topicLinks} /> : <Empty>No topics yet.</Empty> },
    { id: "notes", title: "My notes", body: <Note key={id} name={`log/${id}`} label="My notes" body={note} example="What you'd say about it, what you'd do differently…" /> },
  ];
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
      <OnThisPage parts={parts.map(({ id, title }) => ({ id, title }))}>
        <ActionLine
          actions={
            <>
              {entry.why && (
                <ButtonLink href={roundHref("all", { entry: id })}>
                  <Icon name="play" /> Practise
                </ButtonLink>
              )}
              <EditEntry entry={entry} choices={choices} />
              <AddToEntry entry={entry} />
            </>
          }
        >
          {category && <Pill>{category}</Pill>}
        </ActionLine>
        {!written.length && (
          <div className={styles.bare}>
            <Empty>Nothing written yet. Use Add to write what you did and why.</Empty>
          </div>
        )}
        {parts.map(({ id, title, body }) => (
          <Section key={id} id={id} title={title}>
            {body}
          </Section>
        ))}
        <PreviousNext previous={beside(older)} next={beside(newer)} />
      </OnThisPage>
    </>
  );
}
