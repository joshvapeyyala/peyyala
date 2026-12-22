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
import { changesIn } from "../../../../lib/changes";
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
  const { id, slug, name, emoji, status, oneLine, category, audience, address, url, later, tools, say, checks } = product;

  const fields: Field[] = [
    ...basicFields(product),
    { kind: "text", name: "category", label: "Category", value: category, max: 60, example: "e.g. Clinic management", half: true },
    { kind: "choice", name: "audience", label: "Who it's for", value: audience, options: toOptions(AUDIENCE), none: "Not decided", half: true },
    { kind: "text", name: "address", label: "Address", value: address, max: 120, example: "e.g. caredeck.in", half: true },
    { kind: "text", name: "url", label: "Link", value: url, example: "https://…", half: true },
    { kind: "text", name: "later", label: "Later", hint: "a move that's planned", value: later, max: 300, example: "e.g. Moves to caredeck.peyyala.com in 2027" },
    { kind: "text", name: "tools", label: "Built with", hint: "commas between", value: tools.join(", "), example: "Next.js, PostgreSQL" },
    { kind: "words", name: "say", label: "What to say", hint: "about 30 seconds, out loud", value: say, rows: 6 },
    { kind: "words", name: "checks", label: "Check before you say it", hint: "facts you're not sure of yet, one per line", value: checks.join("\n"), rows: 4, example: "e.g. Price and plans." },
  ];
  const read = (form: FormData): Partial<Product> => ({
    ...basicsOf(form),
    category: textOf(form, "category"),
    audience: textOf(form, "audience") as Audience,
    address: textOf(form, "address"),
    url: textOf(form, "url"),
    later: textOf(form, "later"),
    tools: split(textOf(form, "tools"), ","),
    say: textOf(form, "say"),
    checks: split(textOf(form, "checks"), "\n"),
  });

  function saveAll(form: FormData) {
    const { before, after } = changesIn<Partial<Product>>({ name, emoji, status, oneLine, category, audience, address, url, later, tools, say, checks }, read(form));
    return save({ id, ...after }, { said: "Saved the product", undo: { id, ...before } });
  }

  function remove() {
    router.push(PRODUCTS_PAGE);
    removeSoon({ item: id, text: `Deleted ${name}`, remove: () => send(deleteProduct, { id }), back: () => router.push(productHref(slug)) });
  }

  return (
    <FormButton
      title="Edit the product"
      fields={fields}
      save={saveAll}
      remove={{ name: "Delete product", run: remove }}
    >
      <Icon name="edit" /> Edit product
    </FormButton>
  );
}
