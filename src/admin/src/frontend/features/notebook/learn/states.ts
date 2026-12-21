// How you did on a question, and where that leaves its topic, in words
import type { Tone } from "../../../components/ui/pill";

export const RESULT = {
  knew: { name: "You can answer", tone: "good" },
  due: { name: "Due again", tone: "info" },
  miss: { name: "Not yet", tone: "bad" },
  new: { name: "Not tried", tone: "plain" },
} satisfies Record<string, { name: string; tone: Tone }>;
export type Result = keyof typeof RESULT;
/** In the order they're shown */
export const RESULTS: Result[] = ["knew", "miss", "due", "new"];
export type ResultCounts = { all: number } & Record<Result, number>;

export const TOPIC_STATE = {
  done: { name: "You can answer them all", tone: "good" },
  part: { name: "Some left to practise", tone: "info" },
  miss: { name: "Some to go over again", tone: "bad" },
  new: { name: "Not tried yet", tone: "plain" },
  none: { name: "No questions yet", tone: "plain" },
} satisfies Record<string, { name: string; tone: Tone }>;
export type TopicState = keyof typeof TOPIC_STATE;
