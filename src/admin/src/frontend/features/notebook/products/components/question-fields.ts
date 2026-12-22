// A question's boxes, wherever it's added or changed
import { textOf, type Field } from "../../../../components/ui/fields";
import type { Named, Question } from "../topics";

type Facts = Pick<Question, "question" | "asker" | "answer">;
/** topics: to pick its topic, when it can be moved or added anywhere */
export const questionFields = ({ question, asker, answer }: Facts, askers: Named[], topics?: { value: string; options: Named[] }): Field[] => [
  { kind: "text", name: "question", label: "The question", value: question, max: 200, example: "e.g. How much does it cost?" },
  { kind: "choice", name: "asker", label: "Who asks it", value: asker ?? askers[0]?.id, options: askers, half: Boolean(topics) },
  ...(topics ? [{ kind: "choice" as const, name: "topic", label: "Topic", value: topics.value, options: topics.options, half: true }] : []),
  { kind: "words", name: "answer", label: "How you'd answer", hint: "put what you don't know yet [in square brackets]", value: answer, rows: 6 },
];
export const questionOf = (form: FormData) => ({ question: textOf(form, "question"), asker: textOf(form, "asker"), answer: textOf(form, "answer") });
