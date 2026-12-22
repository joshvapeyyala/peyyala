"use client";

// A topic's questions, to check yourself on, and the boxes a question's pop-ups have
import { recordAnswer } from "@/backend/features/notebook/learn/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { useSave } from "../../../../components/ui/use-save";
import { Words } from "../../../../components/ui/words";
import { QuestionCard, QuestionCards } from "../../components/question-card";
import type { Result } from "../states";

export type Question = { id: string; question: string; answer: string | null; knew: boolean | null; result: Result };

export const questionFields = ({ question, answer }: Pick<Question, "question" | "answer">): Field[] => [
  { kind: "text", name: "question", label: "The question", value: question, max: 200, example: "e.g. What happens when you type a URL?" },
  { kind: "words", name: "answer", label: "How you'd answer", value: answer, rows: 6 },
];
export const questionOf = (form: FormData) => ({ question: textOf(form, "question"), answer: textOf(form, "answer") });

function Item({ item }: { item: Question }) {
  const { save, saving } = useSave(recordAnswer);
  const { id, question, answer, knew, result } = item;

  return (
    <QuestionCard id={id} question={question} result={result} knew={knew} saving={saving} answer={(knew) => void save({ kind: "question", id, knew })}>
      {answer && <Words>{answer}</Words>}
    </QuestionCard>
  );
}

export function Questions({ questions }: { questions: Question[] }) {
  return (
    <QuestionCards>
      {questions.map((item) => (
        <Item key={item.id} item={item} />
      ))}
    </QuestionCards>
  );
}
