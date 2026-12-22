// One to-do: where it stands, why it matters, its steps, and what it's tied to
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { OnThisPage } from "../../../../components/ui/on-this-page";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty, Section } from "../../../../components/ui/section";
import { Words } from "../../../../components/ui/words";
import { formatDay, plural } from "../../../../lib/format";
import { Note } from "../../components/note";
import { Topics, type TopicLink } from "../../components/topics";
import type { TodoChoices } from "../choices";
import { EntryRows, type EntryLine } from "../components/entry-rows";
import { Steps, TodoActions } from "../components/todo-actions";
import { AddToTodo, EditTodo, type EditableTodo } from "../components/todo-forms";
import { dueText, TodoRows, waitingFor, type TodoLine } from "../components/todo-rows";
import { statusHref, todoCode, todoHref } from "../links";
import { STATUS, URGENCY } from "../statuses";
import styles from "./todo-screen.module.css";

type Todo = TodoLine & EditableTodo & { category?: string; topicLinks: TopicLink[]; state: "open" | "done" | "snoozed"; started: boolean; doneAt: Date | null; snoozedUntil: string | null; doneOn: string | null };
type TodoScreenProps = {
  todo: Todo;
  note: string;
  /** In your order, from 1 */
  place: number;
  needs: TodoLine[];
  unblocks: TodoLine[];
  entries: EntryLine[];
  choices: TodoChoices;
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

export function TodoScreen({ todo, note, place, needs, unblocks, entries, choices, previous, next }: TodoScreenProps) {
  const { id, no, title, status, urgency, category, source, why, steps, topicLinks } = todo;
  const stepsDone = steps.filter(({ done }) => done).length;
  const parts = [
    ...(why ? [{ id: "why", title: "Why it matters", body: <Words>{why}</Words> }] : []),
    ...(steps.length ? [{ id: "steps", title: "Steps", aside: `${stepsDone} of ${steps.length} done`, body: <Steps id={id} steps={steps} /> }] : []),
    { id: "needs", title: "Needs first", body: needs.length ? <TodoRows todos={needs} /> : <Empty>Nothing.</Empty> },
    ...(unblocks.length ? [{ id: "unblocks", title: "Unblocks", body: <TodoRows todos={unblocks} /> }] : []),
    { id: "topics", title: "Read first", body: topicLinks.length ? <Topics topics={topicLinks} /> : <Empty>No topics to read first.</Empty> },
    {
      id: "log",
      title: "In the log",
      aside: entries.length ? plural(entries.length, "entry", "entries") : undefined,
      body: entries.length ? <EntryRows entries={entries} /> : <Empty>{status === "done" ? "Done, but not written up yet." : "Nothing yet."}</Empty>,
    },
    { id: "notes", title: "My notes", body: <Note key={id} name={`todo/${id}`} label="My notes" body={note} example="What you tried, what's left, who to ask…" /> },
  ];

  return (
    <>
      <Trail steps={[{ name: STATUS[status].name, href: statusHref(status) }, { name: title }]} />
      <PageTitle title={title}>{todo.note}</PageTitle>
      <OnThisPage parts={parts.map(({ id, title }) => ({ id, title }))}>
        <ActionLine
          actions={
            <>
              <EditTodo todo={todo} choices={choices} />
              <AddToTodo todo={todo} choices={choices} />
            </>
          }
        >
          <code>{todoCode(no)}</code>
          {status !== "done" && <Pill tone={URGENCY[urgency].tone}>{URGENCY[urgency].name}</Pill>}
          {category && <Pill>{category}</Pill>}
          {source && <span>From {source}</span>}
        </ActionLine>
        <div className={styles.now}>
          <p>
            <Pill tone={STATUS[status].tone}>{STATUS[status].name}</Pill>
            <span>{stands(todo, place)}</span>
          </p>
          <TodoActions todo={todo} today={choices.today} />
        </div>
        {!why && !steps.length && (
          <div className={styles.bare}>
            <Empty>No details yet. Use Add to write why it matters and the steps.</Empty>
          </div>
        )}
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
