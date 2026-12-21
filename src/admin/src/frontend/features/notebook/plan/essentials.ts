// A plan's essentials, as its pages show them. The list is shared by every
// plan; the answers are the plan's own.
import type { Tone } from "../../../components/ui/pill";

export type Answer = "done" | "planned" | "no";
export type Level = "launch" | "later";

export type Essential = {
  id: string;
  /** Its group */
  area: string;
  position: number;
  name: string;
  why: string | null;
  example: string | null;
  level: Level;
  /** Nothing: still to decide */
  answer: Answer | null;
  /** How it's done, or why it isn't needed */
  how: string | null;
  dep: string | null;
  note: string | null;
  /** Its to-do in Work */
  todo: string | null;
};
export type EssentialGroup = { id: string; name: string; items: Essential[] };
export type EssentialCounts = { all: number; launch: number; ready: number; done: number; planned: number; no: number; open: number };
/** The to-dos answers point to, by id */
export type WorkLinks = Record<string, { no: number; done: boolean }>;

/** How each answer looks; "open" is no answer yet. In the order the pop-up offers them. */
export const ANSWERS: Record<Answer | "open", { name: string; tone: Tone }> = {
  open: { name: "To decide", tone: "warn" },
  done: { name: "Done", tone: "good" },
  planned: { name: "Planned", tone: "info" },
  no: { name: "Not needed", tone: "plain" },
};
export const ANSWER_OPTIONS = Object.entries(ANSWERS).map(([id, { name }]) => ({ id: id === "open" ? "" : id, name }));
export const answerOf = (essential: Pick<Essential, "answer">) => ANSWERS[essential.answer ?? "open"];

export const LEVELS: Record<Level, string> = { launch: "Before launch", later: "Later" };
export const LEVEL_OPTIONS = Object.entries(LEVELS).map(([id, name]) => ({ id, name }));

/** How many in a list have an answer */
export const decided = (items: Essential[]) => items.filter(({ answer }) => answer).length;

/** What a delete hides while it waits for Undo */
export const essentialItem = (id: string) => `essential/${id}`;
export const groupItem = (name: string) => `essential-group/${name}`;
