"use client";

// What people ask about a topic, and the pop-ups that add and change it
import { useRouter } from "next/navigation";
import { deleteProductQuestion, recordProductAnswer, saveProductQuestion } from "@/backend/features/notebook/products/topics/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { QuestionCard, QuestionCards } from "../../components/question-card";
import { questionHref, askerHref } from "../links";
import { itemOf, type Named, type Question } from "../topics";
import type { Place, TopicPlace } from "./topic-forms";
import { Written } from "./written";

type Facts = Pick<Question, "question" | "asker" | "answer">;
/** topics: to pick its topic, when it can be moved or added anywhere */
const fields = ({ question, asker, answer }: Facts, askers: Named[], topics?: { value: string; options: Named[] }): Field[] => [
  { kind: "text", name: "question", label: "The question", value: question, max: 200, example: "e.g. How much does it cost?" },
  { kind: "choice", name: "asker", label: "Who asks it", value: asker ?? askers[0]?.id, options: askers, half: Boolean(topics) },
  ...(topics ? [{ kind: "choice" as const, name: "topic", label: "Topic", value: topics.value, options: topics.options, half: true }] : []),
  { kind: "words", name: "answer", label: "How you'd answer", hint: "put what you don't know yet [in square brackets]", value: answer, rows: 6 },
];
const read = (form: FormData) => ({ question: textOf(form, "question"), asker: textOf(form, "asker"), answer: textOf(form, "answer") });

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

type AnywhereProps = { product: Place; /** Who can ask it */ groups: Named[]; /** The one picked when it opens */ groupId?: string; topics?: Named[] };

/** Adds a question to any topic: on Questions, where they're sorted by who asks */
export function AddQuestionTo({ product, groups, groupId, topics = [] }: AnywhereProps) {
  const added = useAdded();

  async function add(form: FormData) {
    const topic = textOf(form, "topic");
    const answer = await send(saveProductQuestion, { product: product.id, topic, ...read(form) });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added("Added the question", questionHref(product.slug, `${topic}/${id}`), () => send(deleteProductQuestion, { product: product.id, topic, id }));
    return answer;
  }

  if (!topics.length) return null;
  return (
    <FormButton
      look="main"
      title="Add a question"
      about="Every question belongs to a topic."
      fields={fields({ question: "", asker: groupId ?? null, answer: null }, groups, { value: topics[0].id, options: topics })}
      action="Add question"
      save={add}
    >
      <Icon name="plus" /> Add question
    </FormButton>
  );
}

/** On a question's own page: change any of it, move it to another topic, or delete it */
export function EditQuestion({ product, topic, question, askers, topics }: { product: Place; topic: string; question: Question; askers: Named[]; topics: Named[] }) {
  const { save } = useSave(saveProductQuestion);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, asker, answer } = question;
  const place = { product: product.id, topic, id };

  async function change(form: FormData) {
    const moveTo = textOf(form, "topic");
    const saved = await save({ ...place, ...read(form), moveTo }, { said: "Saved the question", undo: moveTo === topic ? { ...place, question: question.question, asker: asker ?? undefined, answer } : undefined });
    if (!saved.hasError && moveTo !== topic) router.replace(questionHref(product.slug, `${moveTo}/${saved.data.id}`));
    return saved;
  }

  function remove() {
    router.push(askerHref(product.slug, asker ?? ""));
    removeSoon({ item: itemOf(product.id, topic, id), text: "Deleted the question", remove: () => send(deleteProductQuestion, place), back: () => router.push(questionHref(product.slug, `${topic}/${id}`)) });
  }

  return (
    <FormButton title="Edit the question" fields={fields(question, askers, { value: topic, options: topics })} save={change} remove={{ name: "Delete question", run: remove }}>
      <Icon name="edit" /> Edit question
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
      save={(form) => saveEdit({ ...place, id, ...read(form) }, { said: "Saved the question", undo: { ...place, id, question, asker: asker ?? undefined, answer } })}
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
