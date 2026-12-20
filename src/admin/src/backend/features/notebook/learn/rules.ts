// The rules about questions and topics: how you did, and when to ask again. No database here.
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
