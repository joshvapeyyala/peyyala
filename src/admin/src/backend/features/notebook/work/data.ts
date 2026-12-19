// What the Work pages show: to-dos and the log
import "server-only";
import { cache } from "react";
import { requireAdmin } from "@/backend/lib/session";
import { daysFrom, sortOut, STATUSES, type LogEntry, type Status } from "./rules";
import { sampleFocus, sampleLog, sampleToday, sampleTodos } from "./sample";

const DONE_LATELY_DAYS = 30;

/** Everything once per request, however many parts of the page ask */
const load = cache(async () => {
  await requireAdmin();
  const log = [...sampleLog].sort((a, b) => b.day.localeCompare(a.day));
  return { today: sampleToday, focus: sampleFocus, log, ...sortOut(sampleTodos, sampleToday) };
});

type Loaded = Awaited<ReturnType<typeof load>>;

const monthOf = ({ day }: LogEntry) => day.slice(0, 7);
const withTodo = ({ all }: Loaded, entry: LogEntry) => ({ ...entry, todo: all.find(({ id }) => id === entry.todoId) });
const entriesOf = ({ log }: Loaded, todoId: string) => log.filter((entry) => entry.todoId === todoId);

/** The ones beside an item in its list */
const beside = <T>(list: T[], index: number) => ({ previous: list[index - 1], next: list[index + 1] });

/** The soonest days: due, back from snooze, can start */
function comingUp({ all, today }: Loaded) {
  return all
    .flatMap((todo) => [
      { todo, kind: "due" as const, day: todo.status === "done" ? undefined : todo.dueOn },
      { todo, kind: "back" as const, day: todo.status === "snoozed" ? todo.snoozedUntil : undefined },
      { todo, kind: "start" as const, day: todo.startsOn },
    ])
    .flatMap(({ day, ...rest }) => (day ? [{ ...rest, day, inDays: daysFrom(today, day) }] : []))
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(0, 5);
}

export async function getWorkOverview() {
  const work = await load();
  const done = work.withStatus("done").map((todo) => ({ ...todo, entry: entriesOf(work, todo.id)[0] }));
  const snoozed = work.withStatus("snoozed");
  return {
    focus: work.focus,
    canStart: work.upNext.length,
    urgent: work.upNext.filter(({ urgency }) => urgency === "urgent").length,
    waiting: work.withStatus("waiting").length + snoozed.length,
    nextBack: snoozed[0]?.snoozedUntil,
    doneLately: done.filter(({ doneOn }) => doneOn && daysFrom(work.today, doneOn) > -DONE_LATELY_DAYS).length,
    withoutWhy: done.filter(({ entry }) => !entry).length,
    entries: work.log.length,
    upNext: work.upNext.slice(0, 5),
    comingUp: comingUp(work),
    done: done.slice(0, 5),
    log: work.log.slice(0, 3).map((entry) => withTodo(work, entry)),
  };
}

export async function getTodos() {
  const { upNext, withStatus } = await load();
  return { upNext, byStatus: Object.fromEntries(STATUSES.map((status) => [status, withStatus(status)])) as Record<Status, typeof upNext> };
}

/** A to-do's page, by its number: TD-9 is 9 */
export async function getTodo(no: number) {
  const work = await load();
  const todo = work.all.find((item) => item.no === no);
  if (!todo) return;
  const list = work.withStatus(todo.status);
  return {
    todo,
    place: work.upNext.indexOf(todo) + 1,
    needs: work.all.filter(({ id }) => todo.needs?.includes(id)),
    unblocks: work.all.filter(({ needs }) => needs?.includes(todo.id)),
    entries: entriesOf(work, todo.id),
    ...beside(list, list.indexOf(todo)),
  };
}

/** The log by month, newest first */
export async function getLog() {
  const work = await load();
  const months = [...new Set(work.log.map(monthOf))];
  return {
    months: months.map((month) => ({ month, entries: work.log.filter((entry) => monthOf(entry) === month).map((entry) => withTodo(work, entry)) })),
    withoutWhy: work.withStatus("done").filter(({ id }) => !entriesOf(work, id).length),
  };
}

export async function getLogEntry(id: string) {
  const work = await load();
  const index = work.log.findIndex((entry) => entry.id === id);
  if (index < 0) return;
  // Newest first, so the one before it in time is the next in the list
  const { previous: newer, next: older } = beside(work.log, index);
  return { entry: withTodo(work, work.log[index]), newer, older };
}

/** How many, for the side list and the Sections page */
export async function getWorkCounts() {
  const work = await load();
  const { months } = await getLog();
  return {
    canStart: work.upNext.length,
    statuses: STATUSES.map((status) => ({ status, count: work.withStatus(status).length })),
    months: months.map(({ month, entries }) => ({ month, count: entries.length })),
    entries: work.log.length,
  };
}
