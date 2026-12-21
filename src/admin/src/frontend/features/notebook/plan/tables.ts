// A plan's tables, as its pages show them

export type Column = {
  id: string;
  name: string;
  type: string;
  key: boolean;
  unique: boolean;
  empty: boolean;
  indexed: boolean;
  personal: boolean;
  default: string | null;
  values: string | null;
  pointsTo: string | null;
  onDelete: OnDelete | null;
  note: string | null;
  live: boolean;
};
export type Table = { id: string; name: string; groupId: string | null; about: string | null; live: boolean; columns: Column[] };
/** A table as its card shows it */
export type TableCard = { id: string; name: string; about: string | null; live: boolean; columns: number; keys: string[]; pointsTo: string[] };
export type TableGroup = { id: string; name: string; hint: string | null; tables: TableCard[] };

/** The column types to pick from. PostgreSQL's names. */
export const TYPES = ["uuid", "text", "int", "bigint", "numeric", "boolean", "date", "timestamptz", "jsonb", "enum"].map((id) => ({ id, name: id }));

/** What a column does when the row it points to is deleted. The backend keeps the same ids, in plans/rules.ts. */
export const ON_DELETE = { cascade: "Delete this row too", "set null": "Empty this column" };
export type OnDelete = keyof typeof ON_DELETE;
export const ON_DELETE_OPTIONS = Object.entries(ON_DELETE).map(([id, name]) => ({ id, name }));

/** The yes-or-no rules a column can have, with the tag it shows */
export const RULES = [
  { id: "key", name: "Key: names each row", tag: "key" },
  { id: "unique", name: "Unique: no two rows the same", tag: "unique" },
  { id: "empty", name: "Can be empty", tag: "empty ok" },
  { id: "indexed", name: "Indexed: quick to look up by", tag: "indexed" },
  { id: "personal", name: "Personal: about a person", tag: "personal" },
] as const;
export type Rule = (typeof RULES)[number]["id"];

/** The table a column points to: "user.id" is in user */
export const tableOf = (pointsTo: string) => pointsTo.split(".")[0];

/** Table names typed with commas between them, each once */
export const tableNamesOf = (typed: string) => [
  ...new Set(
    typed
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean),
  ),
];
