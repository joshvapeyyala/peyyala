// The Add pop-ups' boxes: pick a part that isn't written yet, and write it
import { wrong } from "../../../../components/call-api";
import { textOf, type Field } from "../../../../components/ui/fields";

type Part<Id extends string> = { id: Id; title: string; example: string };

export const partFields = (parts: readonly Part<string>[]): Field[] => [
  { kind: "choice", name: "part", label: "Which part", value: parts[0].id, options: parts.map(({ id, title }) => ({ id, name: title })) },
  { kind: "words", name: "words", label: "What it says", rows: 6, example: parts.map(({ title, example }) => `${title}: ${example}`).join("\n") },
];

/** What was picked and written, or what's missing */
export function readPart<Id extends string>(form: FormData, parts: readonly Part<Id>[]) {
  const words = textOf(form, "words").trim();
  const part = parts.find(({ id }) => id === textOf(form, "part")) ?? parts[0];
  return { part, words, problem: words ? undefined : wrong("Write what it says", "words") };
}
