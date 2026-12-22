"use client";

// The pop-ups that add and change a plan's tables: their groups, the tables
// themselves, and their columns
import { useRouter } from "next/navigation";
import { deletePlanColumn, deletePlanTable, deletePlanTableGroup, savePlanColumn, savePlanTable, savePlanTableGroup } from "@/backend/features/notebook/plans/tables/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton, type Form } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded, type Added } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { plural } from "../../../../lib/format";
import { itemOf } from "../features";
import { tableGroupHref, tableHref, tablesHref } from "../links";
import { PLAN_STATUS } from "../plan";
import { ON_DELETE_OPTIONS, RULES, TYPES, type Column, type OnDelete, type Rule, type Table, type TableGroup } from "../tables";
import type { Place } from "./feature-forms";

type Named = { id: string; name: string };
const STATUSES = Object.entries(PLAN_STATUS).map(([id, { name }]) => ({ id, name }));
const NAMING = "lowercase, with _ between words";

// ── Groups ──

const groupFields = ({ name, hint }: { name: string; hint: string | null }): Field[] => [
  { kind: "text", name: "name", label: "Name", value: name, max: 60, example: "e.g. Auth" },
  { kind: "words", name: "hint", label: "What's in it", hint: "and which database it's in", value: hint, rows: 2, example: "e.g. Google sign-in for the admin. In peyyala_prod." },
];

function addGroupForm(plan: Place, added: Added): Form {
  async function add(form: FormData) {
    const name = textOf(form, "name");
    const answer = await send(savePlanTableGroup, { plan: plan.id, name, hint: textOf(form, "hint") });
    if (answer.hasError) return answer;
    added(`Added ${name}`, tableGroupHref(plan.slug, answer.data.id), () => send(deletePlanTableGroup, { plan: plan.id, id: answer.data.id }));
    return answer;
  }

  return { title: "Add a group", about: "Tables that belong together, like the ones for sign-in.", fields: groupFields({ name: "", hint: null }), action: "Add group", save: add };
}

/** The one Edit on Tables: any of its groups */
export function EditTableGroups({ plan, groups }: { plan: Place; groups: TableGroup[] }) {
  const { save } = useSave(savePlanTableGroup);
  const { removeSoon } = useNotice();
  if (!groups.length) return null;

  const tabs = groups.map((group) => {
    const { id, name, hint, tables } = group;
    const place = { plan: plan.id, id };
    const item = itemOf(plan.id, id);
    const form: Form = {
      title: "Edit the group",
      about: tables.length ? `${plural(tables.length, "table")} in it. To delete it, move or delete them first.` : "It's empty, so you can delete it.",
      fields: groupFields(group),
      save: (form) => save({ ...place, name: textOf(form, "name"), hint: textOf(form, "hint") }, { said: "Saved the group", undo: { ...place, name, hint } }),
      remove: tables.length ? undefined : { name: "Delete group", run: () => removeSoon({ item, text: `Deleted ${name}`, remove: () => send(deletePlanTableGroup, place) }) },
    };
    return { name, item, form };
  });
  return (
    <FormButton {...tabs[0].form} {...(tabs.length > 1 && { tabs, pick: "Which group" })}>
      <Icon name="edit" /> Edit groups
    </FormButton>
  );
}

// ── Tables ──

type TableFacts = Pick<Table, "name" | "groupId" | "about" | "live">;
const tableFields = ({ name, groupId, about, live }: TableFacts, groups: Named[]): Field[] => [
  { kind: "text", name: "name", label: "Name", hint: NAMING, value: name, max: 63, example: "e.g. log_entries", half: true },
  { kind: "choice", name: "groupId", label: "Group", value: groupId, options: groups, none: "No group", half: true },
  { kind: "words", name: "about", label: "What one row is", value: about, rows: 2, example: "e.g. A device you're signed in on. The cookie carries its token." },
  { kind: "choice", name: "status", label: "Status", hint: "Live once the live database has it", value: live ? "live" : "planned", options: STATUSES, half: true },
];
const readTable = (form: FormData): TableFacts => ({ name: textOf(form, "name"), groupId: textOf(form, "groupId") || null, about: textOf(form, "about"), live: textOf(form, "status") === "live" });

function addTableForm(plan: Place, groups: Named[], added: Added): Form {
  async function add(form: FormData) {
    const facts = readTable(form);
    const answer = await send(savePlanTable, { plan: plan.id, ...facts });
    if (answer.hasError) return answer;
    added(`Added ${facts.name}`, tableHref(plan.slug, facts.name), () => send(deletePlanTable, { plan: plan.id, id: answer.data.id }));
    return answer;
  }

  return { title: "Add a table", about: "One kind of thing it keeps. It starts with an id column as its key.", fields: tableFields({ name: "", groupId: groups[0]?.id ?? null, about: null, live: false }, groups), action: "Add table", save: add };
}

/** The one Add on Tables: a table, or a group to keep tables in */
export function AddToTables({ plan, groups, first }: { plan: Place; groups: Named[]; /** There are no tables or groups yet */ first: boolean }) {
  const added = useAdded();
  const group = addGroupForm(plan, added);
  const table = first ? undefined : addTableForm(plan, groups, added);
  return (
    <FormButton
      look="main"
      {...(table ?? group)}
      tabs={
        table && [
          { name: "Table", form: table },
          { name: "Group", form: group },
        ]
      }
    >
      <Icon name="plus" /> Add
    </FormButton>
  );
}

export function EditTable({ plan, table, groups }: { plan: Place; table: Table; groups: Named[] }) {
  const { say, removeSoon } = useNotice();
  const router = useRouter();
  const { id, name, groupId, about, live, columns } = table;
  const place = { plan: plan.id, id };

  // A new name is a new address: go there, and back again on Undo
  async function change(form: FormData) {
    const facts = readTable(form);
    const answer = await send(savePlanTable, { ...place, ...facts });
    if (answer.hasError) return answer;
    if (facts.name !== name) router.replace(tableHref(plan.slug, facts.name));
    say({
      text: "Saved the table",
      undo: async () => {
        const undone = await send(savePlanTable, { ...place, name, groupId, about, live });
        if (!undone.hasError && facts.name !== name) router.replace(tableHref(plan.slug, name));
        say({ text: undone.hasError ? undone.error.message : "Undone", bad: undone.hasError });
      },
    });
    return answer;
  }

  function remove() {
    router.push(tablesHref(plan.slug));
    removeSoon({ item: itemOf(plan.id, id), text: `Deleted ${name}`, remove: () => send(deletePlanTable, place), back: () => router.push(tableHref(plan.slug, name)) });
  }

  return (
    <FormButton title="Edit the table" about={`${plural(columns.length, "column")}. Renaming it changes what points to it too.`} fields={tableFields(table, groups)} save={change} remove={{ name: "Delete table", run: remove }}>
      <Icon name="edit" /> Edit table
    </FormButton>
  );
}

// ── Columns ──

type ColumnFacts = Omit<Column, "id">;
/** Where a column can go, said by the column it would follow. Counted without the column itself. */
function places(columns: Column[], column?: Column) {
  const others = columns.filter((other) => other !== column);
  return Array.from({ length: others.length + 1 }, (_, at) => ({ id: String(at), name: at ? `${at + 1}. After ${others[at - 1].name}` : `1. First${others.length ? `, before ${others[0].name}` : ""}` }));
}

type ColumnsProps = { plan: Place; table: Table; /** Every key or unique column, as table.column */ targets: string[] };

function columnFields(facts: ColumnFacts, { table, targets }: ColumnsProps, at: number, column?: Column): Field[] {
  const types = TYPES.some(({ id }) => id === facts.type) ? TYPES : [...TYPES, { id: facts.type, name: facts.type }];
  return [
    { kind: "text", name: "name", label: "Name", hint: NAMING, value: facts.name, max: 63, example: "e.g. user_id", half: true },
    { kind: "choice", name: "type", label: "Type", value: facts.type, options: types, half: true },
    { kind: "picks", name: "rules", label: "Rules", value: RULES.filter(({ id }) => facts[id]).map(({ id }) => id), groups: [{ name: "", options: RULES.map(({ id, name }) => ({ id, name })) }], empty: "" },
    { kind: "text", name: "default", label: "Starts as", hint: "optional", value: facts.default, max: 120, example: "e.g. now(), or 'open'", half: true },
    { kind: "text", name: "values", label: "Values", hint: "an enum's, comma by comma", value: facts.values, max: 300, example: "e.g. open, done, snoozed", half: true },
    { kind: "choice", name: "pointsTo", label: "Points to", value: facts.pointsTo, options: targets.map((id) => ({ id, name: id })), none: "Nothing", half: true },
    { kind: "choice", name: "onDelete", label: "When that row is deleted", value: facts.onDelete, options: ON_DELETE_OPTIONS, none: "Not said", half: true },
    { kind: "text", name: "note", label: "Note", hint: "optional", value: facts.note, max: 600, example: "e.g. the number in TD-14" },
    { kind: "choice", name: "status", label: "Status", value: facts.live ? "live" : "planned", options: STATUSES, half: true },
    { kind: "choice", name: "at", label: column ? "Move to" : "Put it", value: String(at), options: places(table.columns, column), half: true },
  ];
}

function readColumn(form: FormData) {
  const rules = form.getAll("rules").map(String);
  const has = (rule: Rule) => rules.includes(rule);
  return {
    name: textOf(form, "name"),
    type: textOf(form, "type"),
    key: has("key"),
    unique: has("unique"),
    empty: has("empty"),
    indexed: has("indexed"),
    personal: has("personal"),
    default: textOf(form, "default"),
    values: textOf(form, "values"),
    pointsTo: textOf(form, "pointsTo"),
    onDelete: textOf(form, "onDelete") as OnDelete | "",
    note: textOf(form, "note"),
    live: textOf(form, "status") === "live",
    at: Number(textOf(form, "at")),
  };
}

const NEW_COLUMN: ColumnFacts = { name: "", type: "text", key: false, unique: false, empty: false, indexed: false, personal: false, default: null, values: null, pointsTo: null, onDelete: null, note: null, live: false };

export function AddColumn(props: ColumnsProps) {
  const { plan, table } = props;
  const added = useAdded();
  const place = { plan: plan.id, table: table.id };

  async function add(form: FormData) {
    const facts = readColumn(form);
    const answer = await send(savePlanColumn, { ...place, ...facts });
    if (answer.hasError) return answer;
    added(`Added ${facts.name}`, undefined, () => send(deletePlanColumn, { ...place, id: answer.data.id }));
    return answer;
  }

  return (
    <FormButton look="main" title="Add a column" about={`One thing each row of ${table.name} keeps.`} fields={columnFields(NEW_COLUMN, props, table.columns.length)} action="Add column" save={add}>
      <Icon name="plus" /> Add column
    </FormButton>
  );
}

/** Edit's pop-up, in a column's details */
export function useColumnForm(props: ColumnsProps) {
  const { plan, table } = props;
  const { save } = useSave(savePlanColumn);
  const { removeSoon } = useNotice();
  return (column: Column): Form => {
    const { id, ...before } = column;
    const at = table.columns.indexOf(column);
    const place = { plan: plan.id, table: table.id, id };
    const undo = { ...place, ...before, default: before.default ?? "", values: before.values ?? "", pointsTo: before.pointsTo ?? "", onDelete: before.onDelete ?? ("" as const), note: before.note ?? "", at };
    return {
      kicker: "Editing the column",
      title: `${table.name}.${column.name}`,
      about: "Renaming it changes what points to it too.",
      fields: columnFields(column, props, at, column),
      save: (form) => save({ ...place, ...readColumn(form) }, { said: `Saved ${textOf(form, "name")}`, undo }),
      remove: { name: "Delete column", run: () => removeSoon({ item: itemOf(plan.id, table.id, id), text: `Deleted ${column.name}`, remove: () => send(deletePlanColumn, place) }) },
    };
  };
}
