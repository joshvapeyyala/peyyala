"use client";

// What people ask about a topic, and the pop-ups that add and change it
import { deleteProductQuestion, recordProductAnswer, saveProductQuestion } from "@/backend/features/notebook/products/topics/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { QuestionCard, QuestionCards } from "../../components/question-card";
import { itemOf, type Named, type Question } from "../topics";
import type { TopicPlace } from "./topic-forms";
import { Written } from "./written";

type Facts = Pick<Question, "question" | "asker" | "answer">;
const fields = ({ question, asker, answer }: Facts, askers: Named[]): Field[] => [
  { kind: "text", name: "question", label: "The question", value: question, max: 200, example: "e.g. How much does it cost?" },
  { kind: "choice", name: "asker", label: "Who asks it", value: asker, options: askers, none: "Anyone" },
  { kind: "words", name: "answer", label: "How you'd answer", hint: "put what you don't know yet [in square brackets]", value: answer, rows: 6 },
];
const read = (form: FormData): Facts => ({ question: textOf(form, "question"), asker: textOf(form, "asker"), answer: textOf(form, "answer") });

export function AddQuestion({ place, askers }: { place: TopicPlace; askers: Named[] }) {
  const added = useAdded();

  async function add(form: FormData) {
    const answer = await send(saveProductQuestion, { ...place, ...read(form) });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added("Added the question", undefined, () => send(deleteProductQuestion, { ...place, id }));
    return answer;
  }

  return (
    <FormButton look="small" title="Add a question" about="Something people ask about this topic." fields={fields({ question: "", asker: null, answer: null }, askers)} action="Add question" save={add}>
      <Icon name="plus" size={13} /> Add question
    </FormButton>
  );
}

function Item({ place, item, askers }: { place: TopicPlace; item: Question; askers: Named[] }) {
  const { save: saveEdit } = useSave(saveProductQuestion);
  const { save: saveAnswer, saving } = useSave(recordProductAnswer);
  const { removeSoon } = useNotice();
  const { id, question, asker, answer, knew, result } = item;
  const key = itemOf(place.product, place.topic, id);

  const edit = (
    <FormButton
      look="small"
      label={`Edit the question: ${question}`}
      title="Edit the question"
      fields={fields(item, askers)}
      save={(form) => saveEdit({ ...place, id, ...read(form) }, { said: "Saved the question", undo: { ...place, id, question, asker, answer } })}
      remove={{ name: "Delete question", run: () => removeSoon({ item: key, text: "Deleted the question", remove: () => send(deleteProductQuestion, { ...place, id }) }) }}
    >
      Edit
    </FormButton>
  );
  return (
    <QuestionCard
      id={key}
      question={question}
      who={askers.find((other) => other.id === asker)?.name}
      result={result}
      knew={knew}
      edit={edit}
      saving={saving}
      answer={(knew) => void saveAnswer({ ...place, id, knew })}
    >
      {answer && <Written text={answer} />}
    </QuestionCard>
  );
}

export function Questions({ place, questions, askers }: { place: TopicPlace; questions: Question[]; askers: Named[] }) {
  return (
    <QuestionCards>
      {questions.map((item) => (
        <Item key={item.id} place={place} item={item} askers={askers} />
      ))}
    </QuestionCards>
  );
}
