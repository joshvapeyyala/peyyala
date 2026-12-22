"use client";

// The pop-ups that add and change a product's topics and their sections
import { useRouter } from "next/navigation";
import { deleteProductQuestion, deleteProductSection, deleteProductTopic, saveProductQuestion, saveProductSection, saveProductTopic } from "@/backend/features/notebook/products/topics/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton, type Form } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded, type Added } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { categoryHref, topicHref } from "../links";
import { itemOf, LOOK, type Look, type Named, type Question, type Section, type Topic } from "../topics";
import { questionFields, questionOf } from "./question-fields";

/** A product: its id for saves, its slug for addresses */
export type Place = { id: string; slug: string };

type TopicFacts = { name: string; oneLine: string | null; categoryId: string };
const topicFields = ({ name, oneLine, categoryId }: TopicFacts, categories: Named[]): Field[] => [
  { kind: "text", name: "name", label: "Topic", value: name, max: 120, example: "e.g. Price and plans" },
  { kind: "text", name: "oneLine", label: "In short", hint: "one line, optional", value: oneLine, max: 160, example: "e.g. What a clinic pays" },
  { kind: "choice", name: "categoryId", label: "Category", value: categoryId, options: categories },
];
const topicOf = (form: FormData): TopicFacts => ({ name: textOf(form, "name"), oneLine: textOf(form, "oneLine"), categoryId: textOf(form, "categoryId") });

/** What adds an item to a group: groups are where it can go, groupId the one picked when it opens. topics: for a question. */
export type AddTo = { product: Place; groups: Named[]; groupId?: string; topics?: Named[] };

export function addTopicForm({ product, groups, groupId = groups[0].id }: AddTo, added: Added): Form {
  async function add(form: FormData) {
    const facts = topicOf(form);
    const answer = await send(saveProductTopic, { product: product.id, ...facts });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added(`Added ${facts.name}`, topicHref(product.slug, id), () => send(deleteProductTopic, { product: product.id, id }));
    return answer;
  }

  return { title: "Add a topic", about: "Its sections and questions are written on its page.", fields: topicFields({ name: "", oneLine: null, categoryId: groupId }, groups), action: "Add topic", save: add };
}

const LOOKS = Object.entries(LOOK).map(([id, { name, hint }]) => ({ id, name: `${name}. ${hint}` }));
type SectionFacts = Omit<Section, "id">;
const sectionFields = ({ title, look, text }: SectionFacts): Field[] => [
  { kind: "text", name: "title", label: "Heading", value: title, max: 120, example: "e.g. Who it's for" },
  { kind: "choice", name: "look", label: "How it looks", value: look, options: LOOKS },
  { kind: "words", name: "text", label: "What it says", hint: "put what you don't know yet [in square brackets]", value: text, rows: 8 },
];
const sectionOf = (form: FormData): SectionFacts => ({ title: textOf(form, "title"), look: textOf(form, "look") as Look, text: textOf(form, "text") });

/** A topic, for saves: its id, and its product's */
export type TopicPlace = { product: string; topic: string };

/** The one Edit on a topic's page: the topic, any of its sections, or any question */
export function EditTopic({ product, topic, categories, askers }: { product: Place; topic: Topic; categories: Named[]; askers: Named[] }) {
  const { save } = useSave(saveProductTopic);
  const { save: saveSection } = useSave(saveProductSection);
  const { save: saveQuestion } = useSave(saveProductQuestion);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, name, oneLine, categoryId, sections, questions } = topic;
  const itself = { product: product.id, id };
  const place: TopicPlace = { product: product.id, topic: id };
  const itemIn = (part: string) => itemOf(product.id, id, part);

  const topicForm: Form = {
    title: "Edit the topic",
    fields: topicFields(topic, categories),
    save: (form) => save({ ...itself, ...topicOf(form) }, { said: "Saved the topic", undo: { ...itself, name, oneLine, categoryId } }),
    remove: {
      name: "Delete topic",
      run: () => {
        router.push(categoryHref(product.slug, categoryId));
        removeSoon({ item: itemOf(product.id, id), text: `Deleted ${name}`, remove: () => send(deleteProductTopic, itself), back: () => router.push(topicHref(product.slug, id)) });
      },
    },
  };
  const sectionForm = (section: Section): Form => ({
    title: "Edit the section",
    fields: sectionFields(section),
    save: (form) => saveSection({ ...place, ...section, ...sectionOf(form) }, { said: `Saved ${section.title}`, undo: { ...place, ...section } }),
    remove: {
      name: "Delete section",
      run: () => removeSoon({ item: itemIn(section.id), text: `Deleted ${section.title}`, remove: () => send(deleteProductSection, { ...place, id: section.id }) }),
    },
  });
  const questionForm = ({ id, question, asker, answer }: Question): Form => ({
    title: "Edit the question",
    fields: questionFields({ question, asker, answer }, askers),
    save: (form) => saveQuestion({ ...place, id, ...questionOf(form) }, { said: "Saved the question", undo: { ...place, id, question, asker: asker ?? undefined, answer } }),
    remove: { name: "Delete question", run: () => removeSoon({ item: itemIn(id), text: "Deleted the question", remove: () => send(deleteProductQuestion, { ...place, id }) }) },
  });

  const tabs = [
    { name: `The topic: ${name}`, form: topicForm },
    ...sections.map((section) => ({ group: "Sections", name: section.title, item: itemIn(section.id), form: sectionForm(section) })),
    ...questions.map((question) => ({ group: "Questions", name: question.question, item: itemIn(question.id), form: questionForm(question) })),
  ];
  return (
    <FormButton {...topicForm} {...(tabs.length > 1 && { tabs, pick: "What to edit" })}>
      <Icon name="edit" /> Edit topic
    </FormButton>
  );
}

/** The one Add on a topic's page: a section, or a question people ask */
export function AddToTopic({ place, name, askers }: { place: TopicPlace; name: string; askers: Named[] }) {
  const added = useAdded();
  const shared = { title: `Add to ${name}`, about: "A section of what to know, or a question people ask." };

  async function addSection(form: FormData) {
    const facts = sectionOf(form);
    const answer = await send(saveProductSection, { ...place, ...facts });
    if (!answer.hasError) added(`Added ${facts.title}`, undefined, () => send(deleteProductSection, { ...place, id: answer.data.id }));
    return answer;
  }
  async function addQuestion(form: FormData) {
    const answer = await send(saveProductQuestion, { ...place, ...questionOf(form) });
    if (!answer.hasError) added("Added the question", undefined, () => send(deleteProductQuestion, { ...place, id: answer.data.id }));
    return answer;
  }

  const section: Form = { ...shared, fields: sectionFields({ title: "", look: "words", text: "" }), action: "Add section", save: addSection };
  const question: Form = { ...shared, fields: questionFields({ question: "", asker: null, answer: null }, askers), action: "Add question", save: addQuestion };
  return (
    <FormButton look="main" {...section} tabs={[{ name: "Section", form: section }, { name: "Question", form: question }]}>
      <Icon name="plus" /> Add
    </FormButton>
  );
}
