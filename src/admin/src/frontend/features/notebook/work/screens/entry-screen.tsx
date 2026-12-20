// One log entry: what we did, why, and what else we looked at
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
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
import { EditEntry, EditEntryPart, EditEntryTopics, type EditableEntry } from "../components/entry-forms";
import type { EntryLine } from "../components/entry-rows";
import { ENTRY_PARTS } from "../entry-parts";
import { entryHref, monthHref, todoCode, todoHref } from "../links";
import styles from "./entry-screen.module.css";

type Entry = EditableEntry & { category?: string; topicLinks: TopicLink[]; todo?: { no: number; title: string } };

const beside = (entry?: EntryLine) => entry && { name: entry.title, href: entryHref(entry.id) };

export function EntryScreen({ entry, note, choices, newer, older }: { entry: Entry; note: string; choices: Choices; newer?: EntryLine; older?: EntryLine }) {
  const { id, day, title, category, todo, topicLinks } = entry;
  const parts = [
    ...ENTRY_PARTS.map((part) => ({
      id: part.id,
      title: part.title,
      action: <EditEntryPart entry={entry} part={part.id} />,
      body: entry[part.id] ? <Words>{entry[part.id]!}</Words> : <Empty>Not written yet.</Empty>,
    })),
    { id: "topics", title: "Topics", action: <EditEntryTopics entry={entry} choices={choices} />, body: topicLinks.length ? <Topics topics={topicLinks} /> : <Empty>No topics yet.</Empty> },
    { id: "notes", title: "My notes", action: undefined, body: <Note key={id} name={`log/${id}`} label="My notes" body={note} example="What you'd say about it, what you'd do differently…" /> },
  ];
  const action = (
    <>
      {entry.why && (
        <ButtonLink href={roundHref("all", { entry: id })}>
          <Icon name="play" /> Practise
        </ButtonLink>
      )}
      <EditEntry entry={entry} choices={choices} />
    </>
  );
  return (
    <>
      <Trail steps={[{ name: formatMonth(day), href: monthHref(day.slice(0, 7)) }, { name: title }]} />
      <PageTitle title={title} action={action}>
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
        {category && (
          <div className={styles.facts}>
            <Pill>{category}</Pill>
          </div>
        )}
        {parts.map(({ id, title, action, body }) => (
          <Section key={id} id={id} title={title} action={action}>
            {body}
          </Section>
        ))}
        <PreviousNext previous={beside(older)} next={beside(newer)} />
      </OnThisPage>
    </>
  );
}
