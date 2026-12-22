// What the Work pages show: to-dos and the log
import "server-only";
import { learnCategories, learnTopics, logEntries, todos } from "@peyyala/db/peyyala/schema/index";
import { asc, desc } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/session";
import { dayOf, today as dayToday } from "@/backend/lib/today";
import { getNote } from "../notes/data";
import { daysFrom, sortOut, STATUSES, waitingOn } from "./rules";

const DONE_LATELY_DAYS = 30;
/** How far ahead Home looks, today included */
const HOME_DAYS = 15;

/** Everything once per request, however many parts of the page ask */
const load = cache(async () => {
  await requireAdmin();
  const [todoRows, entryRows, categories, topics] = await Promise.all([
    db().select().from(todos),
    db().select().from(logEntries).orderBy(desc(logEntries.day), desc(logEntries.createdAt)),
    db().select({ id: learnCategories.id, name: learnCategories.name }).from(learnCategories).orderBy(asc(learnCategories.position)),
    db().select({ id: learnTopics.id, name: learnTopics.name, categoryId: learnTopics.categoryId }).from(learnTopics).orderBy(asc(learnTopics.position)),
  ]);
  const today = dayToday();

  const named = <T extends { categoryId: string | null; topics: string[] }>(row: T) => ({
    ...row,
    category: categories.find(({ id }) => id === row.categoryId)?.name,
    topicLinks: topics.filter(({ id }) => row.topics.includes(id)).map(({ id, name }) => ({ id, name })),
  });
  const sorted = sortOut(
    todoRows.map((todo) => ({ ...named(todo), doneOn: todo.doneAt && dayOf(todo.doneAt) })),
    today,
  );
  const log = entryRows.map((entry) => ({ ...named(entry), todo: sorted.all.find(({ id }) => id === entry.todoId) }));

  // What the forms offer
  const choices = {
    today,
    categories,
    topics: categories.map(({ id, name }) => ({ name, options: topics.filter(({ categoryId }) => categoryId === id) })).filter(({ options }) => options.length),
    todos: sorted.all.map(({ id, no, title }) => ({ id, no, title })).sort((a, b) => b.no - a.no),
  };
  return { today, log, choices, ...sorted };
});

type Loaded = Awaited<ReturnType<typeof load>>;

const monthOf = ({ day }: { day: string }) => day.slice(0, 7);
const entriesOf = ({ log }: Loaded, todoId: string) => log.filter((entry) => entry.todoId === todoId);

/** The ones beside an item in its list */
const beside = <T>(list: T[], index: number) => ({ previous: list[index - 1], next: list[index + 1] });

/** The soonest days: due, back from snooze, can start */
function comingUp({ all, today }: Loaded) {
  return all
    .flatMap((todo) => [
      { todo, kind: "due" as const, day: todo.status === "done" ? null : todo.dueOn },
      { todo, kind: "back" as const, day: todo.status === "snoozed" ? todo.snoozedUntil : null },
      { todo, kind: "start" as const, day: todo.status === "waiting" ? todo.startsOn : null },
    ])
    .flatMap(({ day, ...rest }) => (day ? [{ ...rest, day, inDays: daysFrom(today, day) }] : []))
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(0, 5);
}

export async function getWorkOverview() {
  const [work, focus, note] = await Promise.all([load(), getNote("focus"), getNote("work")]);
  const { lists, upNext, log, today, choices } = work;
  const done = lists.done.map((todo) => ({ ...todo, entry: entriesOf(work, todo.id)[0] }));
  return {
    focus,
    note,
    choices,
    canStart: upNext.length,
    urgent: upNext.filter(({ urgency }) => urgency === "urgent").length,
    waiting: lists.waiting.length + lists.snoozed.length,
    nextBack: lists.snoozed[0]?.snoozedUntil,
    doneLately: done.filter(({ doneOn }) => doneOn && daysFrom(today, doneOn) > -DONE_LATELY_DAYS).length,
    withoutWhy: done.filter(({ entry }) => !entry).length,
    entries: log.length,
    upNext: upNext.slice(0, 5),
    comingUp: comingUp(work),
    done: done.slice(0, 5),
    log: log.slice(0, 3),
  };
}

/** What Home shows: what's in progress, what's due soon or late, and what you finished since Monday */
export async function getWorkDay() {
  const work = await load();
  const { today, all, lists } = work;
  const sinceMonday = (new Date(today).getUTCDay() + 6) % 7;
  return {
    today,
    days: HOME_DAYS,
    inProgress: lists.progress,
    due: all
      .filter(({ status, dueInDays }) => status !== "done" && dueInDays !== undefined && dueInDays < HOME_DAYS)
      .sort((a, b) => a.dueInDays! - b.dueInDays!)
      .map((todo) => ({ ...todo, waitsFor: todo.needs.map((need) => all.find(({ id }) => id === need)).find((need) => need && need.state !== "done")?.no })),
    finished: lists.done.filter(({ doneOn }) => doneOn && daysFrom(doneOn, today) <= sinceMonday).map((todo) => ({ ...todo, logged: entriesOf(work, todo.id).length > 0 })),
  };
}

export async function getTodos() {
  const { upNext, lists, choices } = await load();
  return { upNext, byStatus: lists, choices };
}

/** A to-do's page, by its number: TD-9 is 9 */
export async function getTodo(no: number) {
  const work = await load();
  const todo = work.all.find((item) => item.no === no);
  if (!todo) return;
  const list = work.lists[todo.status];
  // It can't need itself, or one that's waiting for it. A done one is only offered if it's picked already.
  const blocked = waitingOn(todo.id, work.all).add(todo.id);
  return {
    todo,
    note: await getNote(`todo/${todo.id}`),
    place: work.upNext.indexOf(todo) + 1,
    needs: work.all.filter(({ id }) => todo.needs.includes(id)),
    unblocks: work.all.filter(({ needs }) => needs.includes(todo.id)),
    entries: entriesOf(work, todo.id),
    choices: {
      ...work.choices,
      needs: STATUSES.map((status) => ({
        status,
        todos: work.lists[status].filter(({ id }) => !blocked.has(id) && (status !== "done" || todo.needs.includes(id))).map(({ id, no, title }) => ({ id, no, title })),
      })).filter(({ todos }) => todos.length),
    },
    ...beside(list, list.indexOf(todo)),
  };
}

/** The log by month, newest first */
export async function getLog() {
  const work = await load();
  const months = [...new Set(work.log.map(monthOf))];
  return {
    months: months.map((month) => ({ month, entries: work.log.filter((entry) => monthOf(entry) === month) })),
    withoutWhy: work.lists.done.filter(({ id }) => !entriesOf(work, id).length),
    choices: work.choices,
  };
}

export async function getLogEntry(id: string) {
  const { log, choices } = await load();
  const index = log.findIndex((entry) => entry.id === id);
  if (index < 0) return;
  // Newest first, so the one before it in time is the next in the list
  const { previous: newer, next: older } = beside(log, index);
  return { entry: log[index], newer, older, choices, note: await getNote(`log/${id}`) };
}

/** How many, for the side list and the Sections page */
export async function getWorkCounts() {
  const { upNext, lists, log } = await load();
  const { months } = await getLog();
  return {
    canStart: upNext.length,
    statuses: STATUSES.map((status) => ({ status, count: lists[status].length })),
    months: months.map(({ month, entries }) => ({ month, count: entries.length })),
    entries: log.length,
  };
}
