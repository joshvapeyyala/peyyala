"use client";

// The pop-ups that add and change topics, their sections and their questions
import { useRouter } from "next/navigation";
import { deleteQuestion, deleteTopic, saveQuestion, saveTopic } from "@/backend/features/notebook/learn/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton, type Form } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded, type Added } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { changesIn, ticked } from "../../../../lib/changes";
import { partFields, readPart } from "../../components/part-fields";
import { categoryHref, topicHref } from "../links";
import { isWritten, termsToText, textToTerms, TOPIC_PARTS, type TopicPart, type TopicWords } from "../topic-parts";
import { addCategoryForm } from "./category-forms";
import { questionFields, questionOf, type Question } from "./questions";

type Choice = { id: string; name: string };
type Facts = { name: string; oneLine: string | null; categoryId: string };
export type EditableTopic = Facts & TopicWords & { id: string; related: string[] };

const factFields = ({ name, oneLine, categoryId }: Facts, categories: Choice[]): Field[] => [
  { kind: "text", name: "name", label: "Topic", value: name, max: 120, example: "e.g. DNS" },
  { kind: "text", name: "oneLine", label: "What it is", hint: "one line, optional", value: oneLine, max: 160, example: "e.g. The internet's address book" },
  { kind: "choice", name: "categoryId", label: "Category", value: categoryId, options: categories },
];
const factsOf = (form: FormData): Facts => ({ name: textOf(form, "name"), oneLine: textOf(form, "oneLine"), categoryId: textOf(form, "categoryId") });

/** categoryId: the one picked when it opens */
function addTopicForm(categories: Choice[], categoryId: string, added: Added): Form {
  async function add(form: FormData) {
    const facts = factsOf(form);
    const answer = await send(saveTopic, facts);
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added(`Added ${facts.name}`, topicHref(id), () => send(deleteTopic, { id }));
    return answer;
  }

  return { title: "Add a topic", about: "Its sections and questions are written on its page.", fields: factFields({ name: "", oneLine: null, categoryId }, categories), action: "Add topic", save: add };
}

/** Add on the Topics page: a topic, or a category to keep topics in */
export function AddToTopics({ categories }: { categories: Choice[] }) {
  const added = useAdded();
  const category = addCategoryForm(added);
  // A topic needs a category to go in
  const topic = categories.length ? addTopicForm(categories, categories[0].id, added) : undefined;
  return (
    <FormButton
      look="main"
      {...(topic ?? category)}
      tabs={
        topic && [
          { name: "Topic", form: topic },
          { name: "Category", form: category },
        ]
      }
    >
      <Icon name="plus" /> Add
    </FormButton>
  );
}

/** Add on a category's page */
export function AddTopic({ categories, categoryId }: { categories: Choice[]; categoryId: string }) {
  return (
    <FormButton look="main" {...addTopicForm(categories, categoryId, useAdded())}>
      <Icon name="plus" /> Add topic
    </FormButton>
  );
}

/** What a part says, as the box has it, and back */
const partText = (topic: EditableTopic, part: TopicPart) => (part === "terms" ? termsToText(topic.terms) : topic[part]);
const partOf = (part: TopicPart, text: string) => ({ [part]: part === "terms" ? textToTerms(text) : text });

type EditTopicProps = { topic: EditableTopic; questions: Question[]; categories: Choice[]; /** The other topics, to pick related ones from */ others: { name: string; options: Choice[] }[] };

/** The one Edit on a topic's page: the topic, any section that's written, or any question */
export function EditTopic({ topic, questions, categories, others }: EditTopicProps) {
  const { save } = useSave(saveTopic);
  const { save: saveOne } = useSave(saveQuestion);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, name, oneLine, categoryId, related } = topic;

  const topicForm: Form = {
    title: "Edit the topic",
    fields: [
      ...factFields(topic, categories),
      {
        kind: "fold",
        name: "relatedFold",
        label: "Related topics",
        hint: `${related.length} picked`,
        about: "Topics to read next to this one.",
        fields: [{ kind: "picks", name: "related", label: "Related topics", value: related, groups: others, empty: "There are no other topics yet." }],
      },
    ],
    save: (form) => {
      const { before, after } = changesIn({ name, oneLine, categoryId, related }, { ...factsOf(form), related: ticked(form, "related", related) });
      return save({ id, ...after }, { said: "Saved the topic", undo: { id, ...before } });
    },
    remove: {
      name: "Delete topic",
      run: () => {
        router.push(categoryHref(categoryId));
        removeSoon({ item: id, text: `Deleted ${name}`, remove: () => send(deleteTopic, { id }), back: () => router.push(topicHref(id)) });
      },
    },
  };
  const partForm = ({ id: part, title, example }: (typeof TOPIC_PARTS)[number]): Form => {
    const undo = { id, [part]: topic[part] };
    return {
      title: "Edit the section",
      fields: [{ kind: "words", name: part, label: title, hint: example, value: partText(topic, part), rows: 8 }],
      save: (form) => save({ id, ...partOf(part, textOf(form, part)) }, { said: `Saved ${title}`, undo }),
      remove: { name: "Delete section", run: () => void save({ id, ...partOf(part, "") }, { said: `Deleted ${title}`, undo }) },
    };
  };
  const questionForm = ({ id, question, answer }: Question): Form => ({
    title: "Edit the question",
    fields: questionFields({ question, answer }),
    save: (form) => saveOne({ id, ...questionOf(form) }, { said: "Saved the question", undo: { id, question, answer } }),
    remove: { name: "Delete question", run: () => removeSoon({ item: id, text: "Deleted the question", remove: () => send(deleteQuestion, { id }) }) },
  });

  const tabs = [
    { name: `The topic: ${name}`, form: topicForm },
    ...TOPIC_PARTS.filter((part) => isWritten(topic, part.id)).map((part) => ({ group: "Sections", name: part.title, form: partForm(part) })),
    ...questions.map((question) => ({ group: "Questions", name: question.question, item: question.id, form: questionForm(question) })),
  ];
  return (
    <FormButton {...topicForm} {...(tabs.length > 1 && { tabs, pick: "What to edit" })}>
      <Icon name="edit" /> Edit topic
    </FormButton>
  );
}

/** The one Add on a topic's page: a section it doesn't have yet, or a question */
export function AddToTopic({ topic }: { topic: EditableTopic }) {
  const { save } = useSave(saveTopic);
  const added = useAdded();
  const { id, name } = topic;
  const missing = TOPIC_PARTS.filter((part) => !isWritten(topic, part.id));
  const shared = { title: `Add to ${name}`, about: missing.length ? "A section of what to know, or a question to check yourself on." : "Every section is written. Add a question to check yourself on." };

  async function addPart(form: FormData) {
    const { part, words, problem } = readPart(form, missing);
    return problem ?? save({ id, ...partOf(part.id, words) }, { said: `Added ${part.title}`, undo: { id, [part.id]: topic[part.id] } });
  }
  async function addQuestion(form: FormData) {
    const answer = await send(saveQuestion, { topicId: id, ...questionOf(form) });
    if (!answer.hasError) added("Added the question", undefined, () => send(deleteQuestion, { id: answer.data.id }));
    return answer;
  }

  const question: Form = { ...shared, fields: questionFields({ question: "", answer: null }), action: "Add question", save: addQuestion };
  const section: Form | undefined = missing.length ? { ...shared, fields: partFields(missing), action: "Add section", save: addPart } : undefined;
  return (
    <FormButton
      look="main"
      {...(section ?? question)}
      tabs={
        section && [
          { name: "Section", form: section },
          { name: "Question", form: question },
        ]
      }
    >
      <Icon name="plus" /> Add
    </FormButton>
  );
}
