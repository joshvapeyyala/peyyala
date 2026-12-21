"use client";

// The pop-ups that add and change topics
import { useRouter } from "next/navigation";
import { deleteTopic, saveTopic } from "@/backend/features/notebook/learn/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { categoryHref, topicHref } from "../links";
import { isWritten, termsToText, textToTerms, TOPIC_PARTS, type TopicPart, type TopicWords } from "../topic-parts";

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
export function AddTopic({ categories, categoryId = categories[0].id }: { categories: Choice[]; categoryId?: string }) {
  const added = useAdded();

  async function add(form: FormData) {
    const facts = factsOf(form);
    const answer = await send(saveTopic, facts);
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added(`Added ${facts.name}`, topicHref(id), () => send(deleteTopic, { id }));
    return answer;
  }

  return (
    <FormButton look="main" title="Add a topic" about="Its parts and questions are written on its page." fields={factFields({ name: "", oneLine: null, categoryId }, categories)} action="Add topic" save={add}>
      <Icon name="plus" /> Add topic
    </FormButton>
  );
}

export function EditTopic({ topic, categories }: { topic: EditableTopic; categories: Choice[] }) {
  const { save } = useSave(saveTopic);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, name, oneLine, categoryId } = topic;

  function remove() {
    router.push(categoryHref(categoryId));
    removeSoon({ item: id, text: `Deleted ${name}`, remove: () => send(deleteTopic, { id }), back: () => router.push(topicHref(id)) });
  }

  return (
    <FormButton
      title="Edit the topic"
      about="Its parts, questions and related topics are edited where they are, on the page."
      fields={factFields(topic, categories)}
      save={(form) => save({ id, ...factsOf(form) }, { said: "Saved the topic", undo: { id, name, oneLine, categoryId } })}
      remove={{ name: "Delete topic", run: remove }}
    >
      <Icon name="edit" /> Edit topic
    </FormButton>
  );
}

/** The button beside a part, or for writing one that's empty */
export function EditTopicPart({ topic, part }: { topic: EditableTopic; part: TopicPart }) {
  const { save } = useSave(saveTopic);
  const { title, example } = TOPIC_PARTS.find(({ id }) => id === part)!;
  const written = isWritten(topic, part);
  const value = part === "terms" ? termsToText(topic.terms) : topic[part];

  function read(form: FormData) {
    const text = textOf(form, part);
    return part === "terms" ? textToTerms(text) : text;
  }

  return (
    <FormButton
      look="small"
      label={written ? `${title}: edit` : undefined}
      title={title}
      about={written ? "Empty it to take this part off the page." : undefined}
      fields={[{ kind: "words", name: part, label: example, value, rows: 6 }]}
      save={(form) => save({ id: topic.id, [part]: read(form) }, { said: `Saved ${title}`, undo: { id: topic.id, [part]: topic[part] } })}
    >
      {written ? (
        "Edit"
      ) : (
        <>
          <Icon name="plus" size={13} /> {title}
        </>
      )}
    </FormButton>
  );
}

export function EditRelated({ topic, groups }: { topic: EditableTopic; groups: { name: string; options: Choice[] }[] }) {
  const { save } = useSave(saveTopic);
  const { id, related } = topic;
  return (
    <FormButton
      look="small"
      label="Related: edit"
      title="Related topics"
      fields={[{ kind: "picks", name: "related", label: "Related topics", value: related, groups, empty: "There are no other topics yet." }]}
      save={(form) => save({ id, related: form.getAll("related").map(String) }, { said: "Saved the related topics", undo: { id, related } })}
    >
      {related.length ? "Edit" : "Pick"}
    </FormButton>
  );
}
