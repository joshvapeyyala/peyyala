"use client";

// The pop-ups that add and change what a product runs on
import { useRouter } from "next/navigation";
import { deleteProductService, saveProductService } from "@/backend/features/notebook/products/stack/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { todoCode } from "../../work/links";
import { serviceGroupHref, serviceHref } from "../links";
import { SERVICE_STATE, SHARED, type Service, type ServiceState, type Todo } from "../stack";
import { itemOf, type Named } from "../topics";
import type { Place } from "./topic-forms";

const STATES = Object.entries(SERVICE_STATE).map(([id, { name }]) => ({ id, name }));

type Facts = Pick<Service, "name" | "oneLine" | "groupId" | "state" | "own" | "text">;
const fields = ({ name, oneLine, groupId, state, own, text }: Facts, groups: Named[]): Field[] => [
  { kind: "text", name: "name", label: "Service", value: name, max: 120, example: "e.g. Resend" },
  { kind: "text", name: "oneLine", label: "What it is", hint: "one line, optional", value: oneLine, max: 160, example: "e.g. Sends the app's emails" },
  { kind: "choice", name: "groupId", label: "Group", value: groupId, options: groups, half: true },
  { kind: "choice", name: "state", label: "Where it stands", value: state, options: STATES, half: true },
  { kind: "choice", name: "own", label: "Shared?", value: own ? "own" : "shared", options: SHARED },
  { kind: "words", name: "text", label: "What it's for", hint: "optional; put what you don't know yet [in square brackets]", value: text, rows: 4, example: "What this product uses it for." },
];
const read = (form: FormData): Facts => ({
  name: textOf(form, "name"),
  oneLine: textOf(form, "oneLine"),
  groupId: textOf(form, "groupId"),
  state: textOf(form, "state") as ServiceState,
  own: textOf(form, "own") === "own",
  text: textOf(form, "text"),
});

/** groups: where it can go. groupId: the one picked when it opens. */
export function AddService({ product, groups, groupId = groups[0].id }: { product: Place; groups: Named[]; groupId?: string; topics?: Named[] }) {
  const added = useAdded();

  async function add(form: FormData) {
    const facts = read(form);
    const answer = await send(saveProductService, { product: product.id, ...facts });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added(`Added ${facts.name}`, serviceHref(product.slug, id), () => send(deleteProductService, { product: product.id, id }));
    return answer;
  }

  const fresh = { name: "", oneLine: null, groupId, state: "plan" as const, own: true, text: null };
  return (
    <FormButton look="main" title="Add a service" about="Something this product runs on." fields={fields(fresh, groups)} action="Add service" save={add}>
      <Icon name="plus" /> Add service
    </FormButton>
  );
}

export function EditService({ product, service, groups, todos }: { product: Place; service: Service; groups: Named[]; /** The open ones */ todos: Todo[] }) {
  const { save } = useSave(saveProductService);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, name, oneLine, groupId, state, own, text, todoId } = service;
  const place = { product: product.id, id };
  const all: Field[] = [
    ...fields(service, groups),
    { kind: "choice", name: "todoId", label: "Waiting on a to-do", hint: "optional", value: todoId, options: todos.map(({ id, no, title }) => ({ id, name: `${todoCode(no)} · ${title}` })), none: "No to-do" },
  ];

  function remove() {
    router.push(serviceGroupHref(product.slug, groupId));
    removeSoon({ item: itemOf(product.id, id), text: `Deleted ${name}`, remove: () => send(deleteProductService, place), back: () => router.push(serviceHref(product.slug, id)) });
  }

  return (
    <FormButton
      title="Edit the service"
      fields={all}
      save={(form) => save({ ...place, ...read(form), todoId: textOf(form, "todoId") }, { said: `Saved ${name}`, undo: { ...place, name, oneLine, groupId, state, own, text, todoId: todoId ?? "" } })}
      remove={{ name: "Delete service", run: remove }}
    >
      <Icon name="edit" /> Edit service
    </FormButton>
  );
}
