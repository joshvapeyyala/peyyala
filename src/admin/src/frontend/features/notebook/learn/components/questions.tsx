"use client";

// A topic's questions, and the pop-ups that add and change them
import { deleteQuestion, recordAnswer, saveQuestion } from "@/backend/features/notebook/learn/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { Words } from "../../../../components/ui/words";
import { QuestionCard, QuestionCards } from "../../components/question-card";
import type { Result } from "../states";

export type Question = { id: string; question: string; answer: string | null; knew: boolean | null; result: Result };

const fields = ({ question, answer }: Pick<Question, "question" | "answer">): Field[] => [
  { kind: "text", name: "question", label: "The question", value: question, max: 200, example: "e.g. What happens when you type a URL?" },
  { kind: "words", name: "answer", label: "How you'd answer", value: answer, rows: 6 },
];
const read = (form: FormData) => ({ question: textOf(form, "question"), answer: textOf(form, "answer") });

export function AddQuestion({ topicId }: { topicId: string }) {
  const added = useAdded();

  async function add(form: FormData) {
    const answer = await send(saveQuestion, { topicId, ...read(form) });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added("Added the question", undefined, () => send(deleteQuestion, { id }));
    return answer;
  }

  return (
    <FormButton look="small" title="Add a question" about="Something an interviewer could ask about this topic." fields={fields({ question: "", answer: null })} action="Add question" save={add}>
      <Icon name="plus" size={13} /> Add question
    </FormButton>
  );
}

function Item({ item }: { item: Question }) {
  const { save: saveEdit } = useSave(saveQuestion);
  const { save: saveAnswer, saving } = useSave(recordAnswer);
  const { removeSoon } = useNotice();
  const { id, question, answer, knew, result } = item;

  const edit = (
    <FormButton
      look="small"
      label={`Edit the question: ${question}`}
      title="Edit the question"
      fields={fields(item)}
      save={(form) => saveEdit({ id, ...read(form) }, { said: "Saved the question", undo: { id, question, answer } })}
      remove={{ name: "Delete question", run: () => removeSoon({ item: id, text: "Deleted the question", remove: () => send(deleteQuestion, { id }) }) }}
    >
      Edit
    </FormButton>
  );
  return (
    <QuestionCard id={id} question={question} result={result} knew={knew} edit={edit} saving={saving} answer={(knew) => void saveAnswer({ kind: "question", id, knew })}>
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
