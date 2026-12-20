"use client";

// What you can do with a to-do without a form: start it, finish it, tick its
// steps, move it up or down. Each saves at once.
import { createContext, useContext, useOptimistic, useTransition, type ReactNode } from "react";
import { moveTodos, saveTodo } from "@/backend/features/notebook/work/actions";
import { Button } from "../../../../components/ui/button";
import { Icon } from "../../../../components/ui/icon";
import { useSave } from "../../../../components/ui/use-save";
import { addDays } from "../../../../lib/format";
import { todoCode } from "../links";
import type { Status } from "../statuses";
import styles from "./todo-actions.module.css";

type ActionTodo = { id: string; no: number; status: Status; state: "open" | "done" | "snoozed"; started: boolean; snoozedUntil: string | null; doneAt: Date | null };

const ACTIONS = {
  start: { name: "Start", said: "Started", change: () => ({ started: true }) },
  pause: { name: "Pause", said: "Back to not started:", change: () => ({ started: false }) },
  done: { name: "Mark done", said: "Done:", change: () => ({ state: "done" as const }) },
  snooze: { name: "Snooze a week", said: "Snoozed for a week:", change: (today: string) => ({ state: "snoozed" as const, snoozedUntil: addDays(today, 7) }) },
  wake: { name: "Bring it back", said: "Back on your list:", change: () => ({ state: "open" as const }) },
  reopen: { name: "Reopen", said: "Reopened", change: () => ({ state: "open" as const }) },
};

/** What each one can do. The first is the main button. */
const FOR_STATUS: Record<Status, (keyof typeof ACTIONS)[]> = {
  progress: ["done", "pause", "snooze"],
  todo: ["start", "done", "snooze"],
  waiting: ["done", "snooze"],
  snoozed: ["wake", "done"],
  done: ["reopen"],
};

export function TodoActions({ todo, today }: { todo: ActionTodo; today: string }) {
  const { save, saving } = useSave(saveTodo);
  const { id, no, status, state, started, snoozedUntil, doneAt } = todo;
  return (
    <div className={styles.actions}>
      {FOR_STATUS[status].map((key, i) => {
        const { name, said, change } = ACTIONS[key];
        return (
          <Button
            key={key}
            look={i === 0 ? "main" : "plain"}
            disabled={saving}
            onClick={() => save({ id, ...change(today) }, { said: `${said} ${todoCode(no)}`, undo: { id, state, started, snoozedUntil, doneAt } })}
          >
            {name}
          </Button>
        );
      })}
    </div>
  );
}

type Step = { text: string; done: boolean };

export function Steps({ id, steps }: { id: string; steps: Step[] }) {
  const { save } = useSave(saveTodo);
  // Ticked at once, without waiting for the server
  const [shown, show] = useOptimistic(steps);
  const [, startTicking] = useTransition();

  function tick(index: number) {
    const next = shown.map((step, i) => (i === index ? { ...step, done: !step.done } : step));
    startTicking(async () => {
      show(next);
      await save({ id, steps: next });
    });
  }

  return (
    <ol className={styles.steps}>
      {shown.map(({ text, done }, i) => (
        <li key={i} className={done ? styles.done : undefined}>
          <label>
            <input type="checkbox" checked={done} onChange={() => tick(i)} />
            <i aria-hidden="true">{done ? "✓" : i + 1}</i>
            <span>{text}</span>
          </label>
        </li>
      ))}
    </ol>
  );
}

const Order = createContext<{ ids: string[]; move: (id: string, by: 1 | -1) => void; saving: boolean }>({ ids: [], move: () => {}, saving: false });

/** Around a list in your order, so its rows can move. ids: the whole order. */
export function YourOrder({ ids, children }: { ids: string[]; children: ReactNode }) {
  const { save, saving } = useSave(moveTodos);

  function move(id: string, by: 1 | -1) {
    const from = ids.indexOf(id);
    const next = ids.toSpliced(from, 1).toSpliced(from + by, 0, id);
    void save({ ids: next }, { said: `Moved to #${from + by + 1}`, undo: { ids } });
  }

  return <Order value={{ ids, move, saving }}>{children}</Order>;
}

export function MoveButtons({ id, title }: { id: string; title: string }) {
  const { ids, move, saving } = useContext(Order);
  const index = ids.indexOf(id);
  const buttons = [
    { name: "up", by: -1, end: index === 0 },
    { name: "down", by: 1, end: index === ids.length - 1 },
  ] as const;
  return (
    <span className={styles.move}>
      {buttons.map(({ name, by, end }) => (
        // Not "disabled" while saving: the button would lose the keyboard
        <button key={name} type="button" aria-label={`Move ${title} ${name}`} disabled={end} aria-disabled={saving || undefined} onClick={() => !saving && move(id, by)}>
          <Icon name={name} size={14} />
        </button>
      ))}
    </span>
  );
}
