// To-dos in a list: how urgent each one is, and what it's waiting for
import { Pill } from "../../../../components/ui/pill";
import { Row, Rows } from "../../../../components/ui/rows";
import { formatDay, plural } from "../../../../lib/format";
import { todoCode, todoHref } from "../links";
import { URGENCY, type Status } from "../statuses";

export type TodoLine = {
  no: number;
  title: string;
  note?: string;
  urgency: keyof typeof URGENCY;
  status: Status;
  /** Why it's waiting */
  startsOn?: string;
  needsFirst?: string;
  dueOn?: string;
  dueInDays?: number;
  snoozedUntil?: string;
  doneOn?: string;
};

/** Why it can't start yet */
export const waitingFor = ({ startsOn, needsFirst }: TodoLine) => (startsOn ? `starts ${formatDay(startsOn)}` : needsFirst ? `needs “${needsFirst}” first` : "");

/** due 3 Jan, in 27 days */
export function dueText({ dueOn, dueInDays }: TodoLine) {
  if (!dueOn || dueInDays === undefined) return "";
  const left = dueInDays < 0 ? `${plural(-dueInDays, "day")} late` : dueInDays === 0 ? "today" : `in ${plural(dueInDays, "day")}`;
  return `due ${formatDay(dueOn)}, ${left}`;
}

function stands(todo: TodoLine) {
  if (todo.status === "done") return todo.doneOn && `done ${formatDay(todo.doneOn)}`;
  if (todo.status === "snoozed") return todo.snoozedUntil && `back ${formatDay(todo.snoozedUntil)}`;
  return waitingFor(todo) || dueText(todo) || (todo.status === "progress" && "in progress");
}

export function TodoRows({ todos, numbered }: { todos: TodoLine[]; /** For a list in your order */ numbered?: boolean }) {
  return (
    <Rows>
      {todos.map((todo, i) => (
        <Row key={todo.no} code={todoCode(todo.no)} title={todo.title} note={todo.note} href={todoHref(todo.no)} number={numbered ? i + 1 : undefined}>
          {todo.status !== "done" && <Pill tone={URGENCY[todo.urgency].tone}>{URGENCY[todo.urgency].name}</Pill>}
          {stands(todo)}
        </Row>
      ))}
    </Rows>
  );
}
