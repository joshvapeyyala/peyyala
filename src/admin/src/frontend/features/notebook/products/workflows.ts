// A product's workflows, as the pages show them
import type { Stands } from "./groups";
import type { Named } from "./topics";

export type Step = { id: string; by: string; does: string; how: string | null; fails: string[]; uses: string[] };
export type Workflow = Named &
  Stands & {
    groupId: string;
    oneLine: string | null;
    start: string | null;
    end: string | null;
    steps: Step[];
    fails: string[];
    topics: string[];
  };

/** A box's lines, without the empty ones */
export const toLines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
