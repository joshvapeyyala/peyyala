"use server";

// Saves for a plan's Tables: its groups of tables, the tables, and their
// columns. To add one, leave out its id. To change one, send its id and only
// what changed. A column that points to another is written table.column, so
// renaming or deleting either one updates what points to it.
import { randomUUID } from "node:crypto";
import type { PlanColumn, PlanTable } from "@peyyala/db/peyyala/schema/index";
import { failure } from "@peyyala/api/response";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { id as uuid, textOrNothing } from "@/backend/lib/inputs";
import { inItem, put, shortId, take } from "../../products/guide";
import { changePlan } from "../content";
import { ON_DELETE } from "../rules";

const plan = uuid;
const inPlan = z.object({ plan, id: shortId });
const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Table and column names, the way the database has them: user_id */
const dbName = (what: string) =>
  z
    .string()
    .trim()
    .min(1, `Give the ${what} a name`)
    .max(63, "Keep it under 63 characters: that's the most PostgreSQL keeps")
    .regex(/^[a-z][a-z0-9_]*$/, "Use lowercase letters, numbers and _ only, starting with a letter: user_id")
    .optional();

/** Changes every column that points to "from" so it points to "to", or to nothing */
function repoint(tables: PlanTable[], from: (pointsTo: string) => boolean, to: (pointsTo: string) => string | null) {
  tables.forEach(({ columns }) =>
    columns.forEach((column) => {
      if (!column.pointsTo || !from(column.pointsTo)) return;
      column.pointsTo = to(column.pointsTo);
      if (!column.pointsTo) column.onDelete = null;
    }),
  );
}

/** APIs and jobs name the tables they read and write: renames one there, or takes it out */
function renameInUsers(users: { reads: string[]; writes: string[] }[], from: string, to: string | null) {
  const swap = (names: string[]) => names.flatMap((name) => (name !== from ? [name] : to ? [to] : []));
  users.forEach((user) => {
    user.reads = swap(user.reads);
    user.writes = swap(user.writes);
  });
}

// ── Groups ──

const groupInput = z.object({
  plan,
  id: shortId.optional(),
  name: z.string().trim().min(1, "Give the group a name").max(60, "Keep it under 60 characters").optional(),
  hint: textOrNothing(300).optional(),
});

export async function savePlanTableGroup(input: z.input<typeof groupInput>) {
  return runAction(groupInput, input, ({ plan, id, ...change }) =>
    changePlan(plan, ({ tableGroups }) => {
      if (!id && !change.name) return failure(400, "Give the group a name", { field: "name" });
      const same = change.name && tableGroups.find((other) => other.id !== id && sameName(other.name, change.name!));
      if (same) return failure(409, `There's already a group called ${same.name}`, { field: "name" });
      return put(tableGroups, id, change, () => ({ id: randomUUID(), name: change.name!, hint: null }), "Group");
    }),
  );
}

export async function deletePlanTableGroup(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) =>
    changePlan(plan, ({ tableGroups, tables }) => {
      const left = tables.filter(({ groupId }) => groupId === id).length;
      if (left) return failure(409, `It still has ${left === 1 ? "a table" : `${left} tables`}. Move or delete them first.`);
      return take(tableGroups, id, "Group");
    }),
  );
}

// ── Tables ──

const tableInput = z.object({
  plan,
  id: shortId.optional(),
  name: dbName("table"),
  groupId: shortId.or(z.literal("").transform(() => null)).nullable().optional(),
  about: textOrNothing(600).optional(),
  live: z.boolean().optional(),
});

/** A new table starts with its key */
const keyColumn = (): PlanColumn => ({
  id: randomUUID(),
  name: "id",
  type: "uuid",
  key: true,
  unique: false,
  empty: false,
  indexed: false,
  personal: false,
  default: "gen_random_uuid()",
  values: null,
  pointsTo: null,
  onDelete: null,
  note: null,
  live: false,
});

export async function savePlanTable(input: z.input<typeof tableInput>) {
  return runAction(tableInput, input, ({ plan, id, ...change }) =>
    changePlan(plan, ({ tableGroups, tables, apis, jobs }) => {
      if (!id && !change.name) return failure(400, "Give the table a name", { field: "name" });
      if (change.groupId && !tableGroups.some((group) => group.id === change.groupId)) return failure(400, "That group isn't there any more. Reload the page.", { field: "groupId" });
      const same = change.name && tables.find((other) => other.id !== id && other.name === change.name);
      if (same) return failure(409, `There's already a table called ${same.name}`, { field: "name" });
      const before = tables.find((table) => table.id === id)?.name;
      const saved = put(tables, id, change, () => ({ id: randomUUID(), name: change.name!, groupId: null, about: null, live: false, columns: [keyColumn()] }), "Table");
      if (!saved.hasError && before && change.name && change.name !== before) {
        repoint(tables, (to) => to.startsWith(`${before}.`), (to) => `${change.name}${to.slice(before.length)}`);
        renameInUsers([...apis, ...jobs], before, change.name);
      }
      return saved;
    }),
  );
}

/** Deletes a table and its columns. Columns that pointed to it no longer do, and APIs and jobs no longer read or write it. */
export async function deletePlanTable(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) =>
    changePlan(plan, ({ tables, apis, jobs }) => {
      const name = tables.find((table) => table.id === id)?.name;
      const deleted = take(tables, id, "Table");
      if (!deleted.hasError && name) {
        repoint(tables, (to) => to.startsWith(`${name}.`), () => null);
        renameInUsers([...apis, ...jobs], name, null);
      }
      return deleted;
    }),
  );
}

// ── Columns ──

const columnInput = z.object({
  plan,
  table: shortId,
  id: shortId.optional(),
  name: dbName("column"),
  type: z.string().trim().min(1, "Say its type").max(40, "Keep it under 40 characters").optional(),
  key: z.boolean().optional(),
  unique: z.boolean().optional(),
  empty: z.boolean().optional(),
  indexed: z.boolean().optional(),
  personal: z.boolean().optional(),
  default: textOrNothing(120).optional(),
  values: textOrNothing(300).optional(),
  pointsTo: textOrNothing(130).optional(),
  onDelete: z.enum(ON_DELETE).or(z.literal("").transform(() => null)).nullable().optional(),
  note: textOrNothing(600).optional(),
  live: z.boolean().optional(),
  /** Where it goes, counted without it: 0 is first */
  at: z.number().int().min(0).optional(),
});

export async function savePlanColumn(input: z.input<typeof columnInput>) {
  return runAction(columnInput, input, ({ plan, table, id, at, ...change }) =>
    changePlan(plan, ({ tables }) =>
      inItem(tables, table, "Table", (owner) => {
        const { columns } = owner;
        if (!id && !change.name) return failure(400, "Give the column a name", { field: "name" });
        const same = change.name && columns.find((other) => other.id !== id && other.name === change.name);
        if (same) return failure(409, `${owner.name} already has a column called ${same.name}`, { field: "name" });
        if (change.pointsTo) {
          const [name, column] = change.pointsTo.split(".");
          const target = tables.find((other) => other.name === name);
          if (!target?.columns.some((other) => other.name === column)) return failure(400, "Pick a column that's there", { field: "pointsTo" });
        }
        if (change.pointsTo === null) change.onDelete = null;
        const before = columns.find((column) => column.id === id)?.name;
        const fresh = (): PlanColumn => ({ ...keyColumn(), name: change.name!, type: change.type ?? "text", key: false, default: null });
        const saved = put(columns, id, change, fresh, "Column");
        if (saved.hasError) return saved;
        if (before && change.name && change.name !== before) repoint(tables, (to) => to === `${owner.name}.${before}`, () => `${owner.name}.${change.name}`);
        if (at !== undefined) {
          const [column] = columns.splice(columns.findIndex((other) => other.id === saved.data.id), 1);
          columns.splice(Math.min(at, columns.length), 0, column);
        }
        return saved;
      }),
    ),
  );
}

const onTable = inPlan.extend({ table: shortId });

/** Deletes a column. Columns that pointed to it no longer do. */
export async function deletePlanColumn(input: z.input<typeof onTable>) {
  return runAction(onTable, input, ({ plan, table, id }) =>
    changePlan(plan, ({ tables }) =>
      inItem(tables, table, "Table", (owner) => {
        const name = owner.columns.find((column) => column.id === id)?.name;
        const deleted = take(owner.columns, id, "Column");
        if (!deleted.hasError && name) repoint(tables, (to) => to === `${owner.name}.${name}`, () => null);
        return deleted;
      }),
    ),
  );
}
