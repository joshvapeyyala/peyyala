// The Notebook, so far: Learn's categories, topics and questions, Work's to-dos
// and log, products, and notes. Days are dates with no time, in your time zone.
import { boolean, date, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { createdAt, updatedAt } from "../columns";

export const urgencyEnum = pgEnum("todo_urgency", ["urgent", "soon", "whenever"]);
export const todoStateEnum = pgEnum("todo_state", ["open", "done", "snoozed"]);

/** A short list of ids. Whoever deletes a row takes its id out of these. */
const ids = () => jsonb().$type<string[]>().notNull().default([]);

export const learnCategories = pgTable("learn_categories", {
  id: uuid().primaryKey().defaultRandom(),
  /** Not shown any more */
  shelf: text().notNull().default("General"),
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

/** Check yourself: a topic's questions, and your last answer in practice */
export const learnQuestions = pgTable(
  "learn_questions",
  {
    id: uuid().primaryKey().defaultRandom(),
    topicId: uuid()
      .notNull()
      .references(() => learnTopics.id, { onDelete: "cascade" }),
    position: integer().notNull(),
    question: text().notNull(),
    answer: text(),
    /** Your last answer. Empty: not tried. */
    knew: boolean(),
    answeredOn: date(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index().on(table.topicId)],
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

export const productStatusEnum = pgEnum("product_status", ["live", "built", "building", "idea"]);

/** A part of a topic. text is as you typed it: for steps, a list or terms, one per line. */
export type ProductSection = { id: string; title: string; look: "words" | "steps" | "list" | "terms"; text: string };
/** knew and answeredOn are your last answer in practice. Empty: not tried. */
export type ProductQuestion = { id: string; asker: string | null; question: string; answer: string | null; knew: boolean | null; answeredOn: string | null };
export type ProductTopic = { id: string; categoryId: string; name: string; oneLine: string | null; sections: ProductSection[]; questions: ProductQuestion[] };
export type ProductGroup = { id: string; name: string; hint: string | null };
/** Who does a step: a person, the app, an outside service… */
export type ProductActor = { id: string; name: string };
/** by: who does it. fails: what can go wrong here. uses: Stack's services it uses. */
export type ProductStep = { id: string; by: string; does: string; how: string | null; fails: string[]; uses: string[] };
/** How something happens, step by step. fails: what can go wrong that isn't tied to one step. topics: the topics that explain it. */
export type ProductWorkflow = {
  id: string;
  groupId: string;
  name: string;
  oneLine: string | null;
  start: string | null;
  end: string | null;
  steps: ProductStep[];
  fails: string[];
  topics: string[];
};

/** Something a product runs on. state: in use now, changing, planned, going away, or still to find out.
 *  own: each product has its own (or it's shared). todoId: a to-do it's waiting on. */
export type ProductService = {
  id: string;
  groupId: string;
  name: string;
  oneLine: string | null;
  state: "now" | "move" | "plan" | "gone" | "fill";
  own: boolean;
  text: string | null;
  todoId: string | null;
};

/** Everything written about a product, kept in its row. A part nobody has written is left out. */
export type ProductGuide = {
  category?: string | null;
  audience?: "businesses" | "people" | null;
  /** Where people find it, as you'd say it: caredeck.in */
  address?: string | null;
  url?: string | null;
  /** A move that's planned */
  later?: string | null;
  tools?: string[];
  /** How you'd describe it out loud */
  say?: string | null;
  /** Facts to check before you say them */
  checks?: string[];
  /** What its topics are sorted into. Left out: the usual ones (the admin's products/rules.ts). */
  categories?: ProductGroup[];
  topics?: ProductTopic[];
  /** Who asks its questions. Left out: the usual ones. */
  askers?: ProductGroup[];
  /** What its workflows are sorted into. Left out: the usual ones. */
  workflowGroups?: ProductGroup[];
  workflows?: ProductWorkflow[];
  /** Who does its workflows' steps. Left out: the usual ones. */
  actors?: ProductActor[];
  /** What its services are sorted into. Left out: the usual ones. */
  serviceGroups?: ProductGroup[];
  services?: ProductService[];
};

export const products = pgTable("products", {
  id: uuid().primaryKey().defaultRandom(),
  /** In its address: /notebook/products/caredeck. Stays the same when it's renamed. */
  slug: text().notNull().unique(),
  position: integer().notNull(),
  name: text().notNull(),
  emoji: text().notNull(),
  status: productStatusEnum().notNull().default("building"),
  oneLine: text(),
  guide: jsonb().$type<ProductGuide>().notNull().default({}),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** A part of what a plan builds, like a screen: its features are sorted into these */
export type PlanArea = { id: string; name: string };
/** Who can do something */
export type PlanWho = "public" | "member" | "admin" | "you" | "service";
/** Something someone can do with what the plan builds, in one line */
export type PlanFeature = {
  id: string;
  areaId: string;
  /** Starts with a verb: Add a to-do */
  name: string;
  who: PlanWho;
  live: boolean;
  /** The plan's APIs that build it */
  apis: string[];
  note: string | null;
};

/** What kind of piece a part of the system is */
export type PlanPartKind = "user" | "web" | "api" | "worker" | "db" | "cache" | "queue" | "store" | "ext";
/** A big piece of the system: who uses it, the website, the server, the database, an outside service */
export type PlanPart = {
  id: string;
  name: string;
  kind: PlanPartKind;
  /** Where it is in the drawing, from the top left */
  x: number;
  y: number;
  /** What it's responsible for */
  does: string | null;
  /** What it's built with: Next.js, PostgreSQL 18 */
  tech: string | null;
  /** What breaks, and what people see */
  ifStops: string | null;
  whenBusy: string | null;
  /** The same thing on the Dependencies page */
  dep: string | null;
};
/** call: asks and waits. send: sends and moves on. read: reads and writes. hook: calls back. */
export type PlanArrowHow = "call" | "send" | "read" | "hook";
/** One part talking to another */
export type PlanArrow = { id: string; from: string; to: string; how: PlanArrowHow; /** What goes along it */ what: string | null; note: string | null };
/** One thing someone does, step by step along the arrows */
export type PlanFlow = { id: string; name: string; steps: { id: string; arrowId: string; say: string | null }[] };
/** A big choice, and why */
export type PlanDecision = { id: string; chose: string; why: string | null; insteadOf: string | null };

/** service: run by another company. library: code installed into the app. hosting: where it runs. tools: only for building it. */
export type PlanDependencyKind = "service" | "library" | "hosting" | "tools";
/** Where a library's code runs: only "both" adds to what the browser downloads */
export type PlanDependencyRuns = "both" | "server" | "build";
/** Something the plan relies on that someone else makes or runs */
export type PlanDependency = {
  id: string;
  kind: PlanDependencyKind;
  name: string;
  /** What it's for, in a sentence */
  does: string | null;
  /** The live site uses it */
  live: boolean;
  /** A version (^1.2) or a plan (Free tier) */
  version: string | null;
  cost: string | null;
  url: string | null;
  /** What breaks if it goes down, and what you'd do */
  ifDown: string | null;
  note: string | null;
  /** Libraries and tools: where it runs, what it adds to the browser's download, and its size on disk */
  runs: PlanDependencyRuns | null;
  kb: number | null;
  diskMb: number | null;
  /** The plan's APIs that use it */
  apis: string[];
};

/** A group of a plan's tables, like Auth or Notebook */
export type PlanTableGroup = { id: string; name: string; /** Where its tables live, and what they're for */ hint: string | null };
/** What a column does when the row it points to is deleted */
export type PlanOnDelete = "cascade" | "set null";
/** One column of a planned table */
export type PlanColumn = {
  id: string;
  /** In lowercase: user_id */
  name: string;
  /** text, uuid, int, enum, jsonb… */
  type: string;
  key: boolean;
  unique: boolean;
  /** Can be empty (null) */
  empty: boolean;
  indexed: boolean;
  /** Holds something about a person */
  personal: boolean;
  /** What it starts as: now(), 'open', false */
  default: string | null;
  /** An enum's values, comma by comma */
  values: string | null;
  /** The column it points to: user.id */
  pointsTo: string | null;
  onDelete: PlanOnDelete | null;
  note: string | null;
  live: boolean;
};
/** One kind of thing the plan keeps. Each row is one of them. */
export type PlanTable = { id: string; name: string; groupId: string | null; /** What one row is */ about: string | null; live: boolean; columns: PlanColumn[] };

/** A group of a plan's APIs: the part of the app they serve */
export type PlanApiGroup = { id: string; name: string; /** Where they're written, and what they share */ about: string | null };
/** How it's called. ACTION is a server action, named by its function. */
export type PlanApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "ACTION";
/** Who can call it. service is another service calling in: a webhook. */
export type PlanApiWho = "public" | "member" | "admin" | "you" | "service";
/** One thing someone can ask the app to do */
export type PlanApi = {
  id: string;
  groupId: string | null;
  method: PlanApiMethod;
  /** /api/todos, or a server action's function: saveTodo() */
  path: string;
  who: PlanApiWho;
  does: string | null;
  /** Names of the tables it reads and writes */
  reads: string[];
  writes: string[];
  /** What it's sent, what it answers, and its errors, one a line: "401  Please sign in" */
  request: string | null;
  response: string | null;
  errors: string | null;
  live: boolean;
  /** For a webhook: the dependency that calls it, the secret setting that proves it's them, what makes it call, and what happens when it fails */
  sentBy: string | null;
  checkedWith?: string | null;
  event: string | null;
  ifFails: string | null;
};

/** What starts a job: the clock, or something that happened */
export type PlanJobTrigger = "schedule" | "event";
/** Work the app does by itself, when nobody is clicking */
export type PlanJob = {
  id: string;
  name: string;
  trigger: PlanJobTrigger;
  /** "Every night at 02:00", or "After someone sends the contact form" */
  when: string | null;
  does: string | null;
  /** Names of the tables it reads and writes */
  reads: string[];
  writes: string[];
  ifFails: string | null;
  note: string | null;
  live: boolean;
};

/** A value the app is told when it starts, like DATABASE_URL. A secret's value is never kept here: only where it comes from. */
export type PlanSetting = {
  id: string;
  /** The way the code reads it: DATABASE_URL */
  name: string;
  /** Like Database or Sign-in */
  group: string | null;
  does: string | null;
  secret: boolean;
  /** It's in .env on the live server */
  setLive: boolean;
  /** What it is on your computer, in .env.local */
  local: string | null;
  /** Its live value. Never for a secret. */
  liveValue: string | null;
  /** Where its value comes from */
  how: string | null;
  /** The dependency it's for */
  dep: string | null;
  note: string | null;
};

/** What a folder holds, so the rest of the plan has a place in the code */
export type PlanFolderHolds = "ui" | "tables" | "apis" | "jobs" | "settings" | "tests";
/** A folder, or a file that matters on its own. The tree comes from each one's parent. */
export type PlanFolder = {
  id: string;
  /** Its own name, without a /: components, or schema.ts */
  name: string;
  /** The folder it's in; null at the top */
  parent: string | null;
  folder: boolean;
  for: string | null;
  holds: PlanFolderHolds | null;
  /** Folders only: how the files inside are named, and one of them */
  naming: string | null;
  example: string | null;
  note: string | null;
};

export type PlanEssentialAnswer = "done" | "planned" | "no";

/** A plan's answer to one essential. id is the essential's. With no answer, it's still to decide. */
export type PlanEssential = {
  id: string;
  answer: PlanEssentialAnswer | null;
  /** How it's done, or why it isn't needed */
  how: string | null;
  /** The dependency that does it */
  dep: string | null;
  note: string | null;
  /** The to-do in Work for it */
  todo: string | null;
};

/** Everything in a plan but its name, status and what it's for. Each Plan page adds its part. */
export type PlanContent = {
  /** Who uses it */
  users?: string | null;
  /** The live site */
  url?: string | null;
  /** Where its code is */
  repo?: string | null;
  /** What it does, in a sentence or two */
  about?: string | null;
  /** Not doing, for now: so nobody builds it by mistake */
  not?: string | null;
  /** In order */
  areas?: PlanArea[];
  features?: PlanFeature[];
  /** System design: the parts, the arrows between them, and flows along the arrows */
  parts?: PlanPart[];
  arrows?: PlanArrow[];
  flows?: PlanFlow[];
  decisions?: PlanDecision[];
  dependencies?: PlanDependency[];
  tableGroups?: PlanTableGroup[];
  tables?: PlanTable[];
  apiGroups?: PlanApiGroup[];
  apis?: PlanApi[];
  jobs?: PlanJob[];
  settings?: PlanSetting[];
  folders?: PlanFolder[];
  /** Its answer to each essential on the shared list (the essentials table) */
  essentials?: PlanEssential[];
};

export const essentialLevelEnum = pgEnum("essential_level", ["launch", "later"]);

/** What every app should have, whatever it does: one list, shared by every plan. A plan's answers are in its content. */
export const essentials = pgTable("essentials", {
  id: uuid().primaryKey().defaultRandom(),
  /** Its group, e.g. Code quality */
  area: text().notNull(),
  /** Its place in the list; a group comes where its first one is */
  position: integer().notNull(),
  name: text().notNull().unique(),
  /** Why it matters */
  why: text(),
  /** e.g. Biome, runs before each commit */
  example: text(),
  /** launch: a live site shouldn't go without it */
  level: essentialLevelEnum().notNull().default("later"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** One thing you're about to build, and everything written down about it */
export const plans = pgTable("plans", {
  id: uuid().primaryKey().defaultRandom(),
  /** In its address: /notebook/plan/notebook. Stays the same when it's renamed. */
  slug: text().notNull().unique(),
  position: integer().notNull(),
  name: text().notNull(),
  live: boolean().notNull().default(false),
  /** A site or product. A product's name brings its emoji. */
  for: text(),
  content: jsonb().$type<PlanContent>().notNull().default({}),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** My notes on any page. The key is the page (todo/<id>), or "focus". */
export const notes = pgTable("notes", {
  key: text().primaryKey(),
  body: text().notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});
