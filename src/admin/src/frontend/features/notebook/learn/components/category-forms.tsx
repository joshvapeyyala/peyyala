"use client";

// The pop-ups that add and change categories
import { useRouter } from "next/navigation";
import { deleteCategory, saveCategory } from "@/backend/features/notebook/learn/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { plural } from "../../../../lib/format";
import { categoryHref, TOPICS_PAGE } from "../links";

type Facts = { name: string; hint: string | null };

const fields = ({ name, hint }: Facts): Field[] => [
  { kind: "text", name: "name", label: "Name", value: name, max: 120, example: "e.g. Domains & DNS" },
  { kind: "text", name: "hint", label: "What's in it", hint: "one line, optional", value: hint, max: 160, example: "e.g. Addresses, and who answers for them" },
];
const factsOf = (form: FormData): Facts => ({ name: textOf(form, "name"), hint: textOf(form, "hint") });

export function AddCategory({ first }: { /** There are none yet */ first?: boolean }) {
  const added = useAdded();

  async function add(form: FormData) {
    const facts = factsOf(form);
    const answer = await send(saveCategory, facts);
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added(`Added ${facts.name}`, categoryHref(id), () => send(deleteCategory, { id }));
    return answer;
  }

  return (
    <FormButton look={first ? "main" : "plain"} title="Add a category" about="Topics live in categories." fields={fields({ name: "", hint: null })} action="Add category" save={add}>
      <Icon name="plus" /> Add category
    </FormButton>
  );
}

export function EditCategory({ category }: { category: Facts & { id: string; topics: unknown[] } }) {
  const { save } = useSave(saveCategory);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, name, hint, topics } = category;

  function remove() {
    router.push(TOPICS_PAGE);
    removeSoon({ item: id, text: `Deleted ${name}`, remove: () => send(deleteCategory, { id }), back: () => router.push(categoryHref(id)) });
  }

  return (
    <FormButton
      title="Edit the category"
      about={topics.length ? `${plural(topics.length, "topic")} in it. To delete it, move or delete them first.` : "It's empty, so you can delete it."}
      fields={fields(category)}
      save={(form) => save({ id, ...factsOf(form) }, { said: "Saved the category", undo: { id, name, hint } })}
      remove={topics.length ? undefined : { name: "Delete category", run: remove }}
    >
      <Icon name="edit" /> Edit category
    </FormButton>
  );
}
