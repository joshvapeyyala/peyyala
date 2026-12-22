"use client";

// The to-dos in progress, in your order: one big card that slides, and the next
// two beside it. Swiping, the arrows, the arrow keys and the cards beside all
// move the row; the rest follows where the row is.
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "../../../../components/ui/icon";
import { plural } from "../../../../lib/format";
import type { TodoLine } from "../../work/components/todo-rows";
import { todoCode, todoHref } from "../../work/links";
import { dueWords } from "../due";
import styles from "./in-progress.module.css";

export type Going = TodoLine & { steps: { text: string; done: boolean }[] };

const BESIDE = 2;
const TURNS = [
  { by: -1, name: "The one before", icon: "back" },
  { by: 1, name: "The next one", icon: "open" },
] as const;
const KEYS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

const leftOf = ({ steps }: Going) => steps.filter(({ done }) => !done);

export function InProgress({ todos }: { todos: Going[] }) {
  const row = useRef<HTMLDivElement>(null);
  const [scrolledTo, setScrolledTo] = useState(0);
  const at = Math.min(scrolledTo, todos.length - 1);
  const many = todos.length > 1;
  const beside = Array.from({ length: Math.min(BESIDE, todos.length - 1) }, (_, i) => (at + 1 + i) % todos.length);

  const cards = () => [...(row.current?.children ?? [])] as HTMLElement[];

  function slideTo(index: number) {
    const [first, card] = [cards()[0], cards()[index]];
    if (!card) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.current!.scrollTo({ left: card.offsetLeft - first.offsetLeft, behavior: still ? "auto" : "smooth" });
  }

  function follow() {
    const [first, second] = cards();
    if (second) setScrolledTo(Math.round(row.current!.scrollLeft / (second.offsetLeft - first.offsetLeft)));
  }

  function onKeyDown(event: KeyboardEvent) {
    const by = KEYS[event.key];
    if (!by) return;
    event.preventDefault();
    slideTo(at + by);
  }

  return (
    <div className={many ? styles.focus : undefined}>
      <div className={styles.slider} role="region" aria-roledescription="carousel" aria-label="To-dos in progress" onKeyDown={onKeyDown}>
        <div ref={row} className={styles.slides} onScroll={follow}>
          {todos.map((todo, i) => (
            <Slide key={todo.id} todo={todo} first={!i} many={many} />
          ))}
        </div>
        {many && (
          <div className={styles.turn}>
            {TURNS.map(({ by, name, icon }) => (
              <button key={by} type="button" aria-label={name} disabled={!todos[at + by]} onClick={() => slideTo(at + by)}>
                <Icon name={icon} size={18} />
              </button>
            ))}
            <span aria-live="polite">
              {at + 1} of {todos.length}
            </span>
          </div>
        )}
      </div>
      {many && (
        <div className={styles.beside}>
          {beside.map((index) => {
            const todo = todos[index];
            const left = leftOf(todo);
            return (
              <button
                key={todo.id}
                type="button"
                className={styles.next}
                onClick={() => {
                  slideTo(index);
                  cards()[index].focus({ preventScroll: true });
                }}
              >
                <small>
                  {dueWords(todo)}
                  {todo.steps.length > 0 && ` · ${plural(left.length, "step")} left`}
                </small>
                <strong>{todo.title}</strong>
                <span>{left[0] ? `Next: ${left[0].text}` : todo.steps.length ? "Ready to mark done" : "No steps yet"}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Slide({ todo, first, many }: { todo: Going; first: boolean; many: boolean }) {
  const { no, title, steps } = todo;
  const [now, then] = leftOf(todo);
  const number = steps.indexOf(now) + 1;
  return (
    <Link href={todoHref(no)} className={styles.now}>
      <div className={styles.top}>
        <b>{first ? "Now" : todoCode(no)}</b>
        {steps.length > 0 && <span>{title}</span>}
        <span className={styles.due}>{dueWords(todo)}</span>
      </div>
      {steps.length > 0 && (
        <div className={styles.steps} role="img" aria-label={`${steps.length - leftOf(todo).length} of ${steps.length} steps done`}>
          {steps.map(({ done }, i) => (
            <i key={i} className={done ? styles.done : undefined} />
          ))}
        </div>
      )}
      <div className={styles.step}>
        <h3>{now?.text ?? (steps.length ? "Every step is done" : title)}</h3>
        {now && (
          <small>
            Step {number} of {steps.length}
          </small>
        )}
      </div>
      <p className={many ? `${styles.then} ${styles.room}` : styles.then}>
        <span>{then ? `Then: ${then.text}` : now ? "This is the last step." : steps.length ? "Ready to mark done." : "No steps yet."}</span>
      </p>
    </Link>
  );
}
