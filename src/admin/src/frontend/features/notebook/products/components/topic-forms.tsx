"use client";

// The pop-ups that add and change a product's categories, topics and sections
import { useRouter } from "next/navigation";
import { deleteProductCategory, deleteProductSection, deleteProductTopic, saveProductCategory, saveProductSection, saveProductTopic } from "@/backend/features/notebook/products/topics/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { plural } from "../../../../lib/format";
import { categoryHref, topicHref, topicsHref } from "../links";
import { itemOf, LOOK, type Category, type Look, type Named, type Section, type Topic } from "../topics";

/** A product: its id for saves, its slug for addresses */
export type Place = { id: string; slug: string };

type CategoryFacts = { name: string; hint: string | null };
const categoryFields = ({ name, hint }: CategoryFacts): Field[] => [
  { kind: "text", name: "name", label: "Name", value: name, max: 120, example: "e.g. Features" },
  { kind: "text", name: "hint", label: "What's in it", hint: "one line, optional", value: hint, max: 160, example: "e.g. What it does, one thing at a time" },
];
const categoryOf = (form: FormData): CategoryFacts => ({ name: textOf(form, "name"), hint: textOf(form, "hint") });

export function AddCategory({ product, first }: { product: Place; /** There are none yet */ first: boolean }) {
  const added = useAdded();

  async function add(form: FormData) {
    const facts = categoryOf(form);
    const answer = await send(saveProductCategory, { product: product.id, ...facts });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added(`Added ${facts.name}`, categoryHref(product.slug, id), () => send(deleteProductCategory, { product: product.id, id }));
    return answer;
  }

  return (
    <FormButton look={first ? "main" : "plain"} title="Add a category" about="Topics live in categories." fields={categoryFields({ name: "", hint: null })} action="Add category" save={add}>
      <Icon name="plus" /> Add category
    </FormButton>
  );
}

export function EditCategory({ product, category }: { product: Place; category: Category }) {
  const { save } = useSave(saveProductCategory);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, name, hint, topics } = category;
  const place = { product: product.id, id };

  function remove() {
    router.push(topicsHref(product.slug));
    removeSoon({ item: itemOf(product.id, id), text: `Deleted ${name}`, remove: () => send(deleteProductCategory, place), back: () => router.push(categoryHref(product.slug, id)) });
  }

  return (
    <FormButton
      title="Edit the category"
      about={topics.length ? `${plural(topics.length, "topic")} in it. To delete it, move or delete them first.` : "It's empty, so you can delete it."}
      fields={categoryFields(category)}
      save={(form) => save({ ...place, ...categoryOf(form) }, { said: "Saved the category", undo: { ...place, name, hint } })}
      remove={topics.length ? undefined : { name: "Delete category", run: remove }}
    >
      <Icon name="edit" /> Edit category
    </FormButton>
  );
}

type TopicFacts = { name: string; oneLine: string | null; categoryId: string };
const topicFields = ({ name, oneLine, categoryId }: TopicFacts, categories: Named[]): Field[] => [
  { kind: "text", name: "name", label: "Topic", value: name, max: 120, example: "e.g. Price and plans" },
  { kind: "text", name: "oneLine", label: "In short", hint: "one line, optional", value: oneLine, max: 160, example: "e.g. What a clinic pays" },
  { kind: "choice", name: "categoryId", label: "Category", value: categoryId, options: categories },
];
const topicOf = (form: FormData): TopicFacts => ({ name: textOf(form, "name"), oneLine: textOf(form, "oneLine"), categoryId: textOf(form, "categoryId") });

/** categoryId: the one picked when it opens */
export function AddTopic({ product, categories, categoryId = categories[0].id }: { product: Place; categories: Named[]; categoryId?: string }) {
  const added = useAdded();

  async function add(form: FormData) {
    const facts = topicOf(form);
    const answer = await send(saveProductTopic, { product: product.id, ...facts });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added(`Added ${facts.name}`, topicHref(product.slug, id), () => send(deleteProductTopic, { product: product.id, id }));
    return answer;
  }

  return (
    <FormButton look="main" title="Add a topic" about="Its sections and questions are written on its page." fields={topicFields({ name: "", oneLine: null, categoryId }, categories)} action="Add topic" save={add}>
      <Icon name="plus" /> Add topic
    </FormButton>
  );
}

export function EditTopic({ product, topic, categories }: { product: Place; topic: Topic; categories: Named[] }) {
  const { save } = useSave(saveProductTopic);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, name, oneLine, categoryId } = topic;
  const place = { product: product.id, id };

  function remove() {
    router.push(categoryHref(product.slug, categoryId));
    removeSoon({ item: itemOf(product.id, id), text: `Deleted ${name}`, remove: () => send(deleteProductTopic, place), back: () => router.push(topicHref(product.slug, id)) });
  }

  return (
    <FormButton
      title="Edit the topic"
      about="Its sections and questions are edited where they are, on the page."
      fields={topicFields(topic, categories)}
      save={(form) => save({ ...place, ...topicOf(form) }, { said: "Saved the topic", undo: { ...place, name, oneLine, categoryId } })}
      remove={{ name: "Delete topic", run: remove }}
    >
      <Icon name="edit" /> Edit topic
    </FormButton>
  );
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

export function AddSection({ place }: { place: TopicPlace }) {
  const added = useAdded();

  async function add(form: FormData) {
    const facts = sectionOf(form);
    const answer = await send(saveProductSection, { ...place, ...facts });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added(`Added ${facts.title}`, undefined, () => send(deleteProductSection, { ...place, id }));
    return answer;
  }

  return (
    <FormButton look="main" title="Add a section" fields={sectionFields({ title: "", look: "words", text: "" })} action="Add section" save={add}>
      <Icon name="plus" /> Add section
    </FormButton>
  );
}

export function EditSection({ place, section }: { place: TopicPlace; section: Section }) {
  const { save } = useSave(saveProductSection);
  const { removeSoon } = useNotice();
  const { id, title, look, text } = section;
  return (
    <FormButton
      look="small"
      label={`${title}: edit`}
      title="Edit the section"
      fields={sectionFields(section)}
      save={(form) => save({ ...place, id, ...sectionOf(form) }, { said: `Saved ${title}`, undo: { ...place, id, title, look, text } })}
      remove={{ name: "Delete section", run: () => removeSoon({ item: itemOf(place.product, place.topic, id), text: `Deleted ${title}`, remove: () => send(deleteProductSection, { ...place, id }) }) }}
    >
      Edit
    </FormButton>
  );
}
