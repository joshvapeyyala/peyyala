// The rules about to-dos: where each one stands, and your order. No database
// here. Days are text, like "2026-12-07", so they sort and compare as they are.
import type { todos } from "@peyyala/db/peyyala/schema/index";

export type Todo = typeof todos.$inferSelect;

export const STATUSES = ["progress", "todo", "waiting", "snoozed", "done"] as const;
export type Status = (typeof STATUSES)[number];

const URGENCY_ORDER: Todo["urgency"][] = ["urgent", "soon", "whenever"];

export const daysFrom = (today: string, day: string) => Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);

/** Your order. One you haven't placed goes after the last that's at least as urgent. */
function inYourOrder<T extends Todo>(list: T[]) {
  const rank = ({ urgency }: Todo) => URGENCY_ORDER.indexOf(urgency);
  const ordered = list.filter(({ position }) => position !== null).sort((a, b) => a.position! - b.position!);
  for (const todo of list.filter(({ position }) => position === null).sort((a, b) => a.no - b.no)) {
    const after = ordered.findLastIndex((other) => rank(other) <= rank(todo));
    ordered.splice(after + 1, 0, todo);
  }
  return ordered;
}

/** Every to-do with where it stands, and a way to list them by that */
export function sortOut<T extends Todo>(todos: T[], today: string) {
  const byId = new Map(todos.map((todo) => [todo.id, todo]));

  const all = todos.map((todo) => {
    // A snoozed to-do comes back on its day by itself
    const snoozed = todo.state === "snoozed" && (todo.snoozedUntil ?? "") > today;
    const startsOn = !snoozed && todo.notBefore && todo.notBefore > today ? todo.notBefore : null;
    const needsFirst = todo.needs.map((id) => byId.get(id)).find((need) => need && need.state !== "done")?.title;
    const status: Status =
      todo.state === "done" ? "done" : snoozed ? "snoozed" : startsOn || needsFirst ? "waiting" : todo.started ? "progress" : "todo";
    return { ...todo, status, startsOn, needsFirst, dueInDays: todo.dueOn ? daysFrom(today, todo.dueOn) : undefined };
  });

  type Sorted = (typeof all)[number];
  const is = (status: Status) => all.filter((todo) => todo.status === status);
  const upNext = inYourOrder(all.filter(({ status }) => status === "progress" || status === "todo"));
  const inOrder = (status: Status) => upNext.filter((todo) => todo.status === status);
  const lists: Record<Status, Sorted[]> = {
    progress: inOrder("progress"),
    todo: inOrder("todo"),
    waiting: is("waiting").sort((a, b) => a.no - b.no),
    snoozed: is("snoozed").sort((a, b) => a.snoozedUntil!.localeCompare(b.snoozedUntil!)),
    done: is("done").sort((a, b) => Number(b.doneAt) - Number(a.doneAt) || b.no - a.no),
  };
  return { all, lists, /** What you can start or have started */ upNext };
}

/** Every to-do that can't start until this one is done, directly or through another */
export function waitingOn(id: string, todos: Pick<Todo, "id" | "needs">[]) {
  const found = new Set<string>();
  const look = (needed: string) => {
    for (const todo of todos) {
      if (found.has(todo.id) || !todo.needs.includes(needed)) continue;
      found.add(todo.id);
      look(todo.id);
    }
  };
  look(id);
  return found;
}
