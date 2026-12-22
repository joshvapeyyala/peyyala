"use client";

// What people ask about a topic, and the pop-ups that add and change it
import { useRouter } from "next/navigation";
import { deleteProductQuestion, recordProductAnswer, saveProductQuestion } from "@/backend/features/notebook/products/topics/actions";
import { textOf } from "../../../../components/ui/fields";
import { FormButton, type Form } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import type { Added } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { QuestionCard, QuestionCards } from "../../components/question-card";
import { questionHref, askerHref } from "../links";
import { itemOf, type Named, type Question } from "../topics";
import { questionFields, questionOf } from "./question-fields";
import type { AddTo, Place, TopicPlace } from "./topic-forms";
import { Written } from "./written";

/** Adds a question to any topic: on Questions, where they're sorted by who asks. Nothing without a topic to put it in. */
export function addQuestionForm({ product, groups, groupId, topics = [] }: AddTo, added: Added): Form | undefined {
  if (!topics.length) return;

  async function add(form: FormData) {
    const topic = textOf(form, "topic");
    const answer = await send(saveProductQuestion, { product: product.id, topic, ...questionOf(form) });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added("Added the question", questionHref(product.slug, `${topic}/${id}`), () => send(deleteProductQuestion, { product: product.id, topic, id }));
    return answer;
  }

  return {
    title: "Add a question",
    about: "Every question belongs to a topic.",
    fields: questionFields({ question: "", asker: groupId ?? null, answer: null }, groups, { value: topics[0].id, options: topics }),
    action: "Add question",
    save: add,
  };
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
    const saved = await save({ ...place, ...questionOf(form), moveTo }, { said: "Saved the question", undo: moveTo === topic ? { ...place, question: question.question, asker: asker ?? undefined, answer } : undefined });
    if (!saved.hasError && moveTo !== topic) router.replace(questionHref(product.slug, `${moveTo}/${saved.data.id}`));
    return saved;
  }

  function remove() {
    router.push(askerHref(product.slug, asker ?? ""));
    removeSoon({ item: itemOf(product.id, topic, id), text: "Deleted the question", remove: () => send(deleteProductQuestion, place), back: () => router.push(questionHref(product.slug, `${topic}/${id}`)) });
  }

  return (
    <FormButton title="Edit the question" fields={questionFields(question, askers, { value: topic, options: topics })} save={change} remove={{ name: "Delete question", run: remove }}>
      <Icon name="edit" /> Edit question
    </FormButton>
  );
}

function Item({ place, item, askers }: { place: TopicPlace; item: Question; askers: Named[] }) {
  const { save, saving } = useSave(recordProductAnswer);
  const { id, question, asker, answer, knew, result } = item;
  return (
    <QuestionCard
      id={itemOf(place.product, place.topic, id)}
      question={question}
      who={askers.find((other) => other.id === asker)?.name}
      result={result}
      knew={knew}
      saving={saving}
      answer={(knew) => void save({ ...place, id, knew })}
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
