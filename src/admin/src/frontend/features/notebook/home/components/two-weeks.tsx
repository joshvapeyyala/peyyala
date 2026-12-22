// The next two weeks: a dot for each to-do on the day it's due, and all of them
// listed below, late ones first
import Link from "next/link";
import { addDays, formatDay, formatWeekday } from "../../../../lib/format";
import type { TodoLine } from "../../work/components/todo-rows";
import { todoCode, todoHref } from "../../work/links";
import { URGENCY, type Urgency } from "../../work/statuses";
import { daysLate } from "../due";
import styles from "./two-weeks.module.css";

export type DueTodo = TodoLine & { /** The to-do that has to be done first */ waitsFor?: number };

const Dot = ({ urgency }: { urgency: Urgency }) => <i className={`${styles.dot} ${styles[urgency]}`} />;

/** What each colour means, for the ones there are */
export function DotKey({ todos }: { todos: DueTodo[] }) {
  return (Object.keys(URGENCY) as Urgency[])
    .filter((urgency) => todos.some((todo) => todo.urgency === urgency))
    .map((urgency) => (
      <span key={urgency} className={styles.key}>
        <Dot urgency={urgency} />
        {URGENCY[urgency].name}
      </span>
    ));
}

function holdsItUp({ status, waitsFor, startsOn, snoozedUntil }: DueTodo) {
  if (status === "snoozed" && snoozedUntil) return `snoozed until ${formatDay(snoozedUntil)}`;
  if (startsOn) return `starts ${formatDay(startsOn)}`;
  return status === "waiting" && waitsFor && `waits for ${todoCode(waitsFor)}`;
}

export function TwoWeeks({ today, days, todos }: { today: string; days: number; todos: DueTodo[] }) {
  const calendar = Array.from({ length: days }, (_, i) => addDays(today, i));
  return (
    <div className={styles.road}>
      <div className={styles.days} aria-hidden="true">
        {calendar.map((day, i) => {
          const weekday = formatWeekday(day);
          return (
            <div key={day} className={[!i && styles.today, weekday.startsWith("S") && styles.weekend].filter(Boolean).join(" ")}>
              {weekday[0]}
              <span>{weekday.slice(1, 3)}</span>
              <b>{Number(day.slice(8))}</b>
              <p>
                {todos.map((todo) => todo.dueOn === day && <Dot key={todo.id} urgency={todo.urgency} />)}
              </p>
            </div>
          );
        })}
      </div>
      {todos.length ? (
        <ul className={styles.dues}>
          {todos.map((todo) => {
            const late = todo.dueInDays! < 0;
            const held = holdsItUp(todo);
            return (
              <li key={todo.id}>
                <Link href={todoHref(todo.no)}>
                  <span className={late ? styles.late : styles.day}>{late ? daysLate(todo.dueInDays!) : `${formatWeekday(todo.dueOn!).slice(0, 3)} ${formatDay(todo.dueOn!)}`}</span>
                  <Dot urgency={todo.urgency} />
                  <span>
                    <b>{todo.title}</b>
                    {held && <small>{held}</small>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={styles.quiet}>Nothing is due up to {formatDay(calendar[days - 1])}.</p>
      )}
    </div>
  );
}
