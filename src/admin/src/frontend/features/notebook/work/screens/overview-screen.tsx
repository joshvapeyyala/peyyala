// Work's first page: your focus, where things stand, and what's next
import Link from "next/link";
import { PageTitle } from "../../../../components/ui/page-title";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { formatDay, plural } from "../../../../lib/format";
import { Note } from "../../components/note";
import type { Choices } from "../choices";
import { AddEntry } from "../components/entry-forms";
import { EntryRows, type EntryLine } from "../components/entry-rows";
import { TodoRows, type TodoLine } from "../components/todo-rows";
import { entryHref, LOG_PAGE, statusHref, TODO_PAGE, todoCode, todoHref } from "../links";
import styles from "./overview-screen.module.css";

const COMING = { due: "due", back: "back from snooze", start: "can start" };

type Overview = {
  focus: string;
  note: string;
  choices: Choices;
  canStart: number;
  urgent: number;
  waiting: number;
  nextBack?: string | null;
  doneLately: number;
  withoutWhy: number;
  entries: number;
  upNext: TodoLine[];
  comingUp: { todo: TodoLine; kind: keyof typeof COMING; day: string; inDays: number }[];
  done: (TodoLine & { categoryId: string | null; topics: string[]; doneOn: string | null; entry?: { id: string } })[];
  log: EntryLine[];
};

/** needsYou: shown in amber, instead of the green line */
function cardsOf(work: Overview) {
  const newest = work.log[0];
  return [
    { name: "To do", href: TODO_PAGE, count: work.canStart, of: "you can start", needsYou: work.urgent > 0 && `${work.urgent} urgent`, fine: "Nothing urgent" },
    { name: "Waiting", href: statusHref("waiting"), count: work.waiting, of: "waiting or snoozed", needsYou: work.nextBack && `next back ${formatDay(work.nextBack)}`, fine: "Nothing snoozed" },
    { name: "Done", href: statusHref("done"), count: work.doneLately, of: "in the last 30 days", needsYou: work.withoutWhy > 0 && `${work.withoutWhy} without a why`, fine: "All written up" },
    { name: "Log", href: LOG_PAGE, count: work.entries, of: "entries", needsYou: false, fine: newest ? `last on ${formatDay(newest.day)}` : "Nothing yet" },
  ];
}

export function OverviewScreen({ work }: { work: Overview }) {
  return (
    <>
      <PageTitle title="Work">
        <Note name="focus" label="Your focus" body={work.focus} example="Write what you're focused on right now" plain />
      </PageTitle>
      <div className={styles.cards}>
        {cardsOf(work).map(({ name, href, count, of, needsYou, fine }) => (
          <Link key={name} href={href}>
            <h2>{name}</h2>
            <p>
              <b>{count}</b> {of}
            </p>
            <small className={needsYou ? styles.needsYou : undefined}>{needsYou || fine}</small>
          </Link>
        ))}
      </div>

      <div className={styles.two}>
        <Section title="Up next" aside={<Link href={TODO_PAGE}>See all ›</Link>}>
          {work.upNext.length ? <TodoRows todos={work.upNext} numbered /> : <Empty>Nothing to do. Nice.</Empty>}
        </Section>
        <Section title="Coming up">
          {work.comingUp.length ? (
            <Rows>
              {work.comingUp.map(({ todo, kind, day, inDays }) => (
                <Row key={`${todo.no} ${kind}`} item={todo.id} code={formatDay(day)} title={todo.title} href={todoHref(todo.no)} note={`${COMING[kind]}${inDays >= 0 ? ` in ${plural(inDays, "day")}` : ""}`} />
              ))}
            </Rows>
          ) : (
            <Empty>Nothing with a date.</Empty>
          )}
        </Section>
      </div>

      <Section title="Done lately">
        {work.done.length ? (
          <Rows>
            {work.done.map((todo) => (
              <Row key={todo.no} item={todo.id} code={todoCode(todo.no)} title={todo.title} href={todoHref(todo.no)} note={todo.doneOn && `done ${formatDay(todo.doneOn)}`}>
                {todo.entry ? <Link href={entryHref(todo.entry.id)}>In the log</Link> : <AddEntry todo={todo} choices={work.choices} />}
              </Row>
            ))}
          </Rows>
        ) : (
          <Empty>Nothing done yet.</Empty>
        )}
      </Section>

      <Section title="From the log" aside={<Link href={LOG_PAGE}>See all ›</Link>}>
        {work.log.length ? <EntryRows entries={work.log} /> : <Empty>Nothing in the log yet.</Empty>}
      </Section>

      <Section title="My notes">
        <Note name="work" label="My notes" body={work.note} example="What's on your mind, what you're waiting to hear back on…" />
      </Section>
    </>
  );
}
