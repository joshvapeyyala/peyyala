// One to-do: where it stands, why it matters, its steps, and what it's tied to
import { Trail } from "../../../../components/frame/trail";
import { OnThisPage } from "../../../../components/ui/on-this-page";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty, Section } from "../../../../components/ui/section";
import { formatDay, plural } from "../../../../lib/format";
import { EntryRows, type EntryLine } from "../components/entry-rows";
import { dueText, TodoRows, waitingFor, type TodoLine } from "../components/todo-rows";
import { Topics } from "../components/topics";
import { statusHref, todoCode, todoHref } from "../links";
import { STATUS, URGENCY } from "../statuses";
import styles from "./todo-screen.module.css";

type Todo = TodoLine & { category: string; source: string; why?: string; steps?: { text: string; done: boolean }[]; topics?: string[] };
type TodoScreenProps = {
  todo: Todo;
  /** In your order, from 1 */
  place: number;
  needs: TodoLine[];
  unblocks: TodoLine[];
  entries: EntryLine[];
  previous?: TodoLine;
  next?: TodoLine;
};

const beside = (todo?: TodoLine) => todo && { name: todo.title, href: todoHref(todo.no) };
const sentence = (text: string) => text && `${text[0].toUpperCase()}${text.slice(1)}.`;

/** Where it stands, in a sentence or two */
function stands(todo: Todo, place: number) {
  if (todo.status === "done") return todo.doneOn && `Done on ${formatDay(todo.doneOn)}.`;
  const said = {
    progress: `You're on this one: #${place} in your order.`,
    todo: `#${place} in your order.`,
    waiting: sentence(waitingFor(todo)),
    snoozed: `Snoozed until ${todo.snoozedUntil && formatDay(todo.snoozedUntil)}. It comes back on its own.`,
  }[todo.status];
  return `${said} ${sentence(dueText(todo))}`;
}

function Steps({ steps }: { steps: { text: string; done: boolean }[] }) {
  return (
    <ol className={styles.steps}>
      {steps.map(({ text, done }) => (
        <li key={text} className={done ? styles.done : undefined}>
          {text}
        </li>
      ))}
    </ol>
  );
}

export function TodoScreen({ todo, place, needs, unblocks, entries, previous, next }: TodoScreenProps) {
  const { no, title, note, status, urgency, category, source, why, steps = [], topics = [] } = todo;
  const stepsDone = steps.filter(({ done }) => done).length;
  const parts = [
    why && { id: "why", title: "Why it matters", body: <p className={styles.words}>{why}</p> },
    steps.length && { id: "steps", title: "Steps", aside: `${stepsDone} of ${steps.length} done`, body: <Steps steps={steps} /> },
    { id: "needs", title: "Needs first", body: needs.length ? <TodoRows todos={needs} /> : <Empty>Nothing.</Empty> },
    unblocks.length && { id: "unblocks", title: "Unblocks", body: <TodoRows todos={unblocks} /> },
    { id: "topics", title: "Read first", body: topics.length ? <Topics topics={topics} /> : <Empty>No topics to read first.</Empty> },
    {
      id: "log",
      title: "In the log",
      aside: entries.length ? plural(entries.length, "entry", "entries") : undefined,
      body: entries.length ? <EntryRows entries={entries} /> : <Empty>{status === "done" ? "Done, but not written up yet." : "Nothing yet."}</Empty>,
    },
  ].filter((part) => part !== undefined && part !== "" && part !== 0);

  return (
    <>
      <Trail steps={[{ name: STATUS[status].name, href: statusHref(status) }, { name: title }]} />
      <PageTitle title={title}>{note}</PageTitle>
      <OnThisPage parts={parts.map(({ id, title }) => ({ id, title }))}>
        <div className={styles.facts}>
          <code>{todoCode(no)}</code>
          {status !== "done" && <Pill tone={URGENCY[urgency].tone}>{URGENCY[urgency].name}</Pill>}
          <Pill>{category}</Pill>
          <span>From {source}</span>
        </div>
        <p className={styles.now}>
          <Pill tone={STATUS[status].tone}>{STATUS[status].name}</Pill>
          <span>{stands(todo, place)}</span>
        </p>
        {parts.map(({ id, title, aside, body }) => (
          <Section key={id} id={id} title={title} aside={aside}>
            {body}
          </Section>
        ))}
        <PreviousNext previous={beside(previous)} next={beside(next)} />
      </OnThisPage>
    </>
  );
}
