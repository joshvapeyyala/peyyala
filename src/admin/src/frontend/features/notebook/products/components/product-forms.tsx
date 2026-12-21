"use client";

// The pop-ups that add and change a product
import { useRouter } from "next/navigation";
import { deleteProduct, saveProduct } from "@/backend/features/notebook/products/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { productHref, PRODUCTS_PAGE } from "../links";
import { AUDIENCE, STATUS, type Audience, type Product, type Status } from "../product";

const toOptions = (names: Record<string, string>) => Object.entries(names).map(([id, name]) => ({ id, name }));
const STATUSES = Object.entries(STATUS).map(([id, { name }]) => ({ id, name }));

/** Several things typed in one box, with this between them */
const split = (text: string, between: string) =>
  text
    .split(between)
    .map((part) => part.trim())
    .filter(Boolean);

type Basics = Pick<Product, "name" | "emoji" | "status" | "oneLine">;
const basicFields = ({ name, emoji, status, oneLine }: Basics): Field[] => [
  { kind: "text", name: "name", label: "Name", value: name, max: 120, example: "e.g. CareDeck" },
  { kind: "text", name: "emoji", label: "Emoji", value: emoji, max: 16, example: "e.g. 🩺", half: true },
  { kind: "choice", name: "status", label: "Status", value: status, options: STATUSES, half: true },
  { kind: "text", name: "oneLine", label: "What it is", hint: "one line, optional", value: oneLine, max: 160, example: "e.g. Appointments and billing for small clinics" },
];
const basicsOf = (form: FormData): Basics => ({ name: textOf(form, "name"), emoji: textOf(form, "emoji"), status: textOf(form, "status") as Status, oneLine: textOf(form, "oneLine") });

export function AddProduct() {
  const added = useAdded();

  async function add(form: FormData) {
    const basics = basicsOf(form);
    const answer = await send(saveProduct, basics);
    if (answer.hasError) return answer;
    const { id, slug } = answer.data;
    added(`Added ${basics.name}`, productHref(slug), () => send(deleteProduct, { id }));
    return answer;
  }

  return (
    <FormButton look="main" title="Add a product" about="The rest is written on its page." fields={basicFields({ name: "", emoji: "", status: "building", oneLine: null })} action="Add product" save={add}>
      <Icon name="plus" /> Add product
    </FormButton>
  );
}

export function EditProduct({ product }: { product: Product }) {
  const { save } = useSave(saveProduct);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, slug, name, emoji, status, oneLine, category, audience, address, url, later, tools } = product;

  const fields: Field[] = [
    ...basicFields(product),
    { kind: "text", name: "category", label: "Category", value: category, max: 60, example: "e.g. Clinic management", half: true },
    { kind: "choice", name: "audience", label: "Who it's for", value: audience, options: toOptions(AUDIENCE), none: "Not decided", half: true },
    { kind: "text", name: "address", label: "Address", value: address, max: 120, example: "e.g. caredeck.in", half: true },
    { kind: "text", name: "url", label: "Link", value: url, example: "https://…", half: true },
    { kind: "text", name: "later", label: "Later", hint: "a move that's planned", value: later, max: 300, example: "e.g. Moves to caredeck.peyyala.com in 2027" },
    { kind: "text", name: "tools", label: "Built with", hint: "commas between", value: tools.join(", "), example: "Next.js, PostgreSQL" },
  ];
  const read = (form: FormData) => ({
    ...basicsOf(form),
    category: textOf(form, "category"),
    audience: textOf(form, "audience") as Audience | "",
    address: textOf(form, "address"),
    url: textOf(form, "url"),
    later: textOf(form, "later"),
    tools: split(textOf(form, "tools"), ","),
  });

  function remove() {
    router.push(PRODUCTS_PAGE);
    removeSoon({ item: id, text: `Deleted ${name}`, remove: () => send(deleteProduct, { id }), back: () => router.push(productHref(slug)) });
  }

  return (
    <FormButton
      title="Edit the product"
      about="What to say about it, and what to check, are edited on the page."
      fields={fields}
      save={(form) => save({ id, ...read(form) }, { said: "Saved the product", undo: { id, name, emoji, status, oneLine, category, audience, address, url, later, tools } })}
      remove={{ name: "Delete product", run: remove }}
    >
      <Icon name="edit" /> Edit product
    </FormButton>
  );
}

export function EditSay({ product: { id, say } }: { product: Product }) {
  const { save } = useSave(saveProduct);
  return (
    <FormButton
      look="small"
      label={say ? "What to say: edit" : undefined}
      title="What to say"
      about="About 30 seconds, out loud."
      fields={[{ kind: "words", name: "say", label: "How you'd describe it", value: say, rows: 8 }]}
      save={(form) => save({ id, say: textOf(form, "say") }, { said: "Saved what to say", undo: { id, say } })}
    >
      {say ? "Edit" : "Write"}
    </FormButton>
  );
}

export function EditChecks({ product: { id, checks } }: { product: Product }) {
  const { save } = useSave(saveProduct);
  return (
    <FormButton
      look="small"
      label={checks.length ? "Check before you say it: edit" : undefined}
      title="Check before you say it"
      about="Facts you're not sure of yet."
      fields={[{ kind: "words", name: "checks", label: "One per line", value: checks.join("\n"), rows: 7, example: "e.g. Price and plans." }]}
      save={(form) => save({ id, checks: split(textOf(form, "checks"), "\n") }, { said: "Saved what to check", undo: { id, checks } })}
    >
      {checks.length ? "Edit" : "Add"}
    </FormButton>
  );
}
