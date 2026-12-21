"use client";

// The pop-ups that add and change the groups a product's guide is sorted into
import { useRouter } from "next/navigation";
import { deleteProductGroup, saveProductGroup } from "@/backend/features/notebook/products/groups/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { plural } from "../../../../lib/format";
import { GROUP_KINDS, type Group, type GroupKind } from "../groups";
import { itemOf } from "../topics";
import type { Place } from "./topic-forms";

type Facts = { name: string; hint: string | null };
const fields = (kind: GroupKind, { name, hint }: Facts): Field[] => [
  { kind: "text", name: "name", label: "Name", value: name, max: 120, example: GROUP_KINDS[kind].example },
  { kind: "text", name: "hint", label: "What's in it", hint: "one line, optional", value: hint, max: 160, example: GROUP_KINDS[kind].hintExample },
];
const read = (form: FormData): Facts => ({ name: textOf(form, "name"), hint: textOf(form, "hint") });

export function AddGroup({ product, kind, first }: { product: Place; kind: GroupKind; /** There are none yet */ first: boolean }) {
  const added = useAdded();
  const { one, items, groupHref } = GROUP_KINDS[kind];

  async function add(form: FormData) {
    const facts = read(form);
    const answer = await send(saveProductGroup, { product: product.id, list: kind, ...facts });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added(`Added ${facts.name}`, groupHref(product.slug, id), () => send(deleteProductGroup, { product: product.id, list: kind, id }));
    return answer;
  }

  return (
    <FormButton look={first ? "main" : "plain"} title={`Add a ${one}`} about={`Its ${items} are sorted into ${GROUP_KINDS[kind].many}.`} fields={fields(kind, { name: "", hint: null })} action={`Add ${one}`} save={add}>
      <Icon name="plus" /> Add {one}
    </FormButton>
  );
}

export function EditGroup({ product, kind, group }: { product: Place; kind: GroupKind; group: Group }) {
  const { save } = useSave(saveProductGroup);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { one, item, partHref, groupHref } = GROUP_KINDS[kind];
  const { id, name, hint, items } = group;
  const place = { product: product.id, list: kind, id };

  function remove() {
    router.push(partHref(product.slug));
    removeSoon({ item: itemOf(product.id, id), text: `Deleted ${name}`, remove: () => send(deleteProductGroup, place), back: () => router.push(groupHref(product.slug, id)) });
  }

  return (
    <FormButton
      title={`Edit the ${one}`}
      about={items.length ? `${plural(items.length, item)} in it. To delete it, move or delete them first.` : "It's empty, so you can delete it."}
      fields={fields(kind, group)}
      save={(form) => save({ ...place, ...read(form) }, { said: `Saved the ${one}`, undo: { ...place, name, hint } })}
      remove={items.length ? undefined : { name: `Delete ${one}`, run: remove }}
    >
      <Icon name="edit" /> Edit {one}
    </FormButton>
  );
}
