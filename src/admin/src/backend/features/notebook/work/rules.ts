// What a to-do and a log entry are, and the rules about them. Days are text,
// like "2026-12-07", so they sort and compare as they are.
export type Urgency = "urgent" | "soon" | "whenever";
export type Todo = {
  id: string;
  no: number;
  title: string;
  note?: string;
  urgency: Urgency;
  category: string;
  source: string;
  state: "open" | "done" | "snoozed";
  started?: boolean;
  why?: string;
  steps?: { text: string; done: boolean }[];
  /** Ids of the to-dos that have to be done first */
  needs?: string[];
  topics?: string[];
  dueOn?: string;
  notBefore?: string;
  snoozedUntil?: string;
  doneOn?: string;
  /** Your order of what you can start */
  position?: number;
};
export type LogEntry = {
  id: string;
  day: string;
  title: string;
  category: string;
  todoId?: string;
  what?: string;
  why?: string;
  instead?: string;
  topics?: string[];
};

export const STATUSES = ["progress", "todo", "waiting", "snoozed", "done"] as const;
export type Status = (typeof STATUSES)[number];

export const daysFrom = (today: string, day: string) => Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);

/** Every to-do with where it stands, and a way to list them by that */
export function sortOut(todos: Todo[], today: string) {
  const byId = new Map(todos.map((todo) => [todo.id, todo]));

  const all = todos.map((todo) => {
    // A snoozed to-do comes back on its day by itself
    const snoozed = todo.state === "snoozed" && (todo.snoozedUntil ?? "") > today;
    const startsOn = !snoozed && todo.notBefore && todo.notBefore > today ? todo.notBefore : undefined;
    const needsFirst = todo.needs?.map((id) => byId.get(id)).find((need) => need && need.state !== "done")?.title;
    const status: Status =
      todo.state === "done" ? "done" : snoozed ? "snoozed" : startsOn || needsFirst ? "waiting" : todo.started ? "progress" : "todo";
    return { ...todo, status, startsOn, needsFirst, dueInDays: todo.dueOn ? daysFrom(today, todo.dueOn) : undefined };
  });

  type Sorted = (typeof all)[number];
  const byPosition = (a: Sorted, b: Sorted) => (a.position ?? Infinity) - (b.position ?? Infinity) || a.no - b.no;
  const order: Record<Status, (a: Sorted, b: Sorted) => number> = {
    progress: byPosition,
    todo: byPosition,
    waiting: (a, b) => a.no - b.no,
    snoozed: (a, b) => (a.snoozedUntil ?? "").localeCompare(b.snoozedUntil ?? ""),
    done: (a, b) => (b.doneOn ?? "").localeCompare(a.doneOn ?? "") || b.no - a.no,
  };
  return {
    all,
    withStatus: (status: Status) => all.filter((todo) => todo.status === status).sort(order[status]),
    /** What you can start or have started, in your order */
    upNext: all.filter(({ status }) => status === "progress" || status === "todo").sort(byPosition),
  };
}
