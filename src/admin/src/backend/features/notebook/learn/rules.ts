// The rules about questions and topics: how you did, when to ask again, and
// what each round asks. No database here.
import type { learnQuestions } from "@peyyala/db/peyyala/schema/index";

type Answered = Pick<typeof learnQuestions.$inferSelect, "knew" | "answeredOn">;

/** One you knew is due again after this many days */
const DUE_AFTER_DAYS = 14;

export type Result = "knew" | "due" | "miss" | "new";

export function resultOf({ knew, answeredOn }: Answered, today: string): Result {
  if (knew === null) return "new";
  if (!knew) return "miss";
  return answeredOn && Date.parse(today) - Date.parse(answeredOn) >= DUE_AFTER_DAYS * 86_400_000 ? "due" : "knew";
}

export type TopicState = "done" | "part" | "miss" | "new" | "none";

/** Where a topic stands, from how you did on its questions */
export function stateOf(results: Result[]): TopicState {
  if (!results.length) return "none";
  if (results.every((result) => result === "knew")) return "done";
  if (results.includes("miss")) return "miss";
  return results.every((result) => result === "new") ? "new" : "part";
}

/** The ones you missed first, then what's due, then new ones, then the ones you know */
const ASK_ORDER: Result[] = ["miss", "due", "new", "knew"];
const TODAY_ASKS = 10;

type Asked = { kind: "question" | "entry"; result: Result };

const PICK = {
  today: (cards) => cards.filter(({ result }) => result !== "knew").slice(0, TODAY_ASKS),
  missed: (cards) => cards.filter(({ result }) => result === "miss"),
  decisions: (cards) => cards.filter(({ kind }) => kind === "entry"),
  all: (cards) => cards,
} satisfies Record<string, <T extends Asked>(cards: T[]) => T[]>;

export type RoundId = keyof typeof PICK;
export const ROUND_IDS = Object.keys(PICK) as RoundId[];
export const isRound = (text: string): text is RoundId => Object.hasOwn(PICK, text);

/** What a round asks, in order */
export const cardsFor = <T extends Asked>(round: RoundId, cards: T[]): T[] =>
  PICK[round](cards.toSorted((a, b) => ASK_ORDER.indexOf(a.result) - ASK_ORDER.indexOf(b.result)));
