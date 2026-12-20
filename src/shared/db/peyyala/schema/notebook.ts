// The Notebook, so far: Work's to-dos and log, the Learn categories and topics
// they point at, and notes. Days are dates with no time, in your time zone.
import { boolean, date, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { createdAt, updatedAt } from "../columns";

export const urgencyEnum = pgEnum("todo_urgency", ["urgent", "soon", "whenever"]);
export const todoStateEnum = pgEnum("todo_state", ["open", "done", "snoozed"]);

/** A short list of ids. Whoever deletes a row takes its id out of these. */
const ids = () => jsonb().$type<string[]>().notNull().default([]);

export const learnCategories = pgTable("learn_categories", {
  id: uuid().primaryKey().defaultRandom(),
  shelf: text().notNull(),
  position: integer().notNull(),
  name: text().notNull().unique(),
  hint: text(),
  icon: text().notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const learnTopics = pgTable(
  "learn_topics",
  {
    id: uuid().primaryKey().defaultRandom(),
    categoryId: uuid()
      .notNull()
      .references(() => learnCategories.id),
    position: integer().notNull(),
    name: text().notNull(),
    oneLine: text(),
    what: text(),
    why: text(),
    /** How it's used here */
    here: text(),
    records: text(),
    terms: jsonb().$type<{ term: string; meaning: string }[]>().notNull().default([]),
    /** How you'd explain it out loud */
    say: text(),
    related: ids(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index().on(table.categoryId)],
);

/** Where a to-do stands comes from its state, started, dates and needs (the admin's work/rules.ts) */
export const todos = pgTable(
  "todos",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** The number in TD-14. Never used again, also after a delete. */
    no: integer().notNull().unique().generatedByDefaultAsIdentity(),
    title: text().notNull(),
    note: text(),
    urgency: urgencyEnum().notNull().default("whenever"),
    categoryId: uuid().references(() => learnCategories.id, { onDelete: "set null" }),
    /** Where it came from, e.g. Mail checks */
    source: text(),
    state: todoStateEnum().notNull().default("open"),
    started: boolean().notNull().default(false),
    why: text(),
    steps: jsonb().$type<{ text: string; done: boolean }[]>().notNull().default([]),
    /** To-dos that have to be done first */
    needs: ids(),
    /** Learn topics to read first */
    topics: ids(),
    dueOn: date(),
    notBefore: date(),
    /** It's back on this day by itself: no job wakes it */
    snoozedUntil: date(),
    doneAt: timestamp({ withTimezone: true }),
    /** Your order. Empty: it goes after the others that are as urgent. */
    position: integer(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index().on(table.categoryId)],
);

export const logEntries = pgTable(
  "log_entries",
  {
    id: uuid().primaryKey().defaultRandom(),
    day: date().notNull(),
    title: text().notNull(),
    categoryId: uuid().references(() => learnCategories.id, { onDelete: "set null" }),
    todoId: uuid().references(() => todos.id, { onDelete: "set null" }),
    what: text(),
    why: text(),
    /** What else you looked at, and why not */
    instead: text(),
    topics: ids(),
    /** Your last answer in practice. Empty: not tried. */
    knew: boolean(),
    answeredOn: date(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index().on(table.day), index().on(table.categoryId), index().on(table.todoId)],
);

/** My notes on any page. The key is the page (todo/<id>), or "focus". */
export const notes = pgTable("notes", {
  key: text().primaryKey(),
  body: text().notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});
