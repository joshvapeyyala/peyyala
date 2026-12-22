"use client";

// The pop-ups that add and change a product's workflows and their steps
import { useRouter } from "next/navigation";
import { deleteProductStep, deleteProductWorkflow, saveProductStep, saveProductWorkflow } from "@/backend/features/notebook/products/workflows/actions";
import { wrong } from "../../../../components/call-api";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton, type Form } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded, type Added } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { workflowGroupHref, workflowHref } from "../links";
import { itemOf, type Named } from "../topics";
import { toLines, type Step, type Workflow } from "../workflows";
import type { AddTo, Place } from "./topic-forms";

const GAPS = "put what you don't know yet [in square brackets]";

type Facts = Pick<Workflow, "name" | "oneLine" | "groupId">;
const nameFields = ({ name, oneLine, groupId }: Facts, groups: Named[]): Field[] => [
  { kind: "text", name: "name", label: "Workflow", value: name, max: 120, example: "e.g. Log in" },
  { kind: "text", name: "oneLine", label: "What it gets done", hint: "one line, optional", value: oneLine, max: 160, example: "e.g. Someone at the clinic signs in." },
  { kind: "choice", name: "groupId", label: "Group", value: groupId, options: groups },
];
const readNames = (form: FormData): Facts => ({ name: textOf(form, "name"), oneLine: textOf(form, "oneLine"), groupId: textOf(form, "groupId") });

export function addWorkflowForm({ product, groups, groupId = groups[0].id }: AddTo, added: Added): Form {
  async function add(form: FormData) {
    const facts = readNames(form);
    const answer = await send(saveProductWorkflow, { product: product.id, ...facts });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added(`Added ${facts.name}`, workflowHref(product.slug, id), () => send(deleteProductWorkflow, { product: product.id, id }));
    return answer;
  }

  return { title: "Add a workflow", about: "Its steps are written on its page.", fields: nameFields({ name: "", oneLine: null, groupId }, groups), action: "Add workflow", save: add };
}

type Picks = { name: string; options: Named[] }[];
type Choices = { groups: Named[]; topics: Picks; services: Picks };

/** A workflow, for saves: its id, and its product's */
export type WorkflowPlace = { product: string; workflow: string };

const cut = (text: string) => (text.length > 52 ? `${text.slice(0, 50)}…` : text);

/** Where a step can go, said by the step it would follow. Counted without the step itself. */
function places(steps: Step[], step?: Step) {
  const others = steps.filter((other) => other !== step);
  return Array.from({ length: others.length + 1 }, (_, at) => ({
    id: String(at),
    name: `${at + 1}. ${!others.length ? "The first step" : at ? `After: ${cut(others[at - 1].does)}` : `At the start, before: ${cut(others[0].does)}`}`,
  }));
}

const stepFields = (step: Partial<Step>, actors: Named[], steps: Step[], at: number, services: Picks): Field[] => [
  { kind: "choice", name: "by", label: "Who does it", value: step.by ?? actors[0]?.id, options: actors, half: true },
  { kind: "text", name: "newActor", label: "Or someone new", hint: "optional", value: "", max: 40, example: "e.g. Admin", half: true },
  { kind: "text", name: "does", label: "What happens", hint: GAPS, value: step.does, max: 300, example: "e.g. Checks the email and password." },
  { kind: "words", name: "how", label: "Behind the scenes", hint: "optional", value: step.how, rows: 3, example: "e.g. better-auth checks the password hash in PostgreSQL." },
  { kind: "words", name: "fails", label: "What can go wrong here", hint: "one per line", value: step.fails?.join("\n"), rows: 2, example: "e.g. The password is wrong." },
  { kind: "picks", name: "uses", label: "Uses from Stack", value: step.uses ?? [], groups: services, empty: "This product has nothing in Stack yet." },
  { kind: "choice", name: "at", label: step.id ? "Move to" : "Put it", value: String(at), options: places(steps, step.id ? (step as Step) : undefined) },
];
const readStep = (form: FormData) => ({
  by: textOf(form, "by"),
  newActor: textOf(form, "newActor"),
  does: textOf(form, "does"),
  how: textOf(form, "how"),
  fails: toLines(textOf(form, "fails")),
  uses: form.getAll("uses").map(String),
  at: Number(textOf(form, "at")),
});

/** The one Edit on a workflow's page: the workflow, or any of its steps */
export function EditWorkflow({ product, workflow, actors, choices }: { product: Place; workflow: Workflow; actors: Named[]; choices: Choices }) {
  const { save } = useSave(saveProductWorkflow);
  const { save: saveStep } = useSave(saveProductStep);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, name, oneLine, groupId, start, end, steps, fails, topics } = workflow;
  const itself = { product: product.id, id };
  const place: WorkflowPlace = { product: product.id, workflow: id };

  const workflowForm: Form = {
    title: "Edit the workflow",
    fields: [
      ...nameFields(workflow, choices.groups),
      { kind: "words", name: "start", label: "Starts when", hint: GAPS, value: start, rows: 2, example: "e.g. They open the app and click Log in." },
      { kind: "words", name: "end", label: "Ends with", hint: GAPS, value: end, rows: 2, example: "e.g. They see their dashboard." },
      { kind: "words", name: "fails", label: "Anything else that can go wrong", hint: "one per line; what goes wrong at a step goes on the step", value: fails.join("\n"), rows: 3 },
      { kind: "picks", name: "topics", label: "Related topics", value: topics, groups: choices.topics, empty: "This product has no topics yet." },
    ],
    save: (form) =>
      save(
        { ...itself, ...readNames(form), start: textOf(form, "start"), end: textOf(form, "end"), fails: toLines(textOf(form, "fails")), topics: form.getAll("topics").map(String) },
        { said: "Saved the workflow", undo: { ...itself, name, oneLine, groupId, start, end, fails, topics } },
      ),
    remove: {
      name: "Delete workflow",
      run: () => {
        router.push(workflowGroupHref(product.slug, groupId));
        removeSoon({ item: itemOf(product.id, id), text: `Deleted ${name}`, remove: () => send(deleteProductWorkflow, itself), back: () => router.push(workflowHref(product.slug, id)) });
      },
    },
  };
  const stepForm = (step: Step, at: number): Form => ({
    title: `Edit step ${at + 1}`,
    fields: stepFields(step, actors, steps, at, choices.services),
    save: (form) => saveStep({ ...place, id: step.id, ...readStep(form) }, { said: `Saved step ${at + 1}`, undo: { ...place, ...step, at } }),
    remove: {
      name: "Delete step",
      run: () => removeSoon({ item: itemOf(product.id, id, step.id), text: `Deleted step ${at + 1}`, remove: () => send(deleteProductStep, { ...place, id: step.id }) }),
    },
  });

  const tabs = [
    { name: `The workflow: ${name}`, form: workflowForm },
    ...steps.map((step, at) => ({ group: "Steps", name: `${at + 1}. ${cut(step.does)}`, item: itemOf(product.id, id, step.id), form: stepForm(step, at) })),
  ];
  return (
    <FormButton {...workflowForm} {...(tabs.length > 1 && { tabs, pick: "What to edit" })}>
      <Icon name="edit" /> Edit workflow
    </FormButton>
  );
}

/** The one Add on a workflow's page: a step, or something that can go wrong */
export function AddToWorkflow({ place, workflow, actors, services }: { place: WorkflowPlace; workflow: Workflow; actors: Named[]; /** What a step can use, from Stack */ services: Picks }) {
  const added = useAdded();
  const { save: saveWorkflow } = useSave(saveProductWorkflow);
  const { save: saveStep } = useSave(saveProductStep);
  const { id, name, steps, fails } = workflow;
  const shared = { title: `Add to ${name}`, about: "A step in it, or something that can go wrong." };

  async function addStep(form: FormData) {
    const answer = await send(saveProductStep, { ...place, ...readStep(form) });
    if (!answer.hasError) added("Added the step", undefined, () => send(deleteProductStep, { ...place, id: answer.data.id }));
    return answer;
  }
  async function addFail(form: FormData) {
    const lines = toLines(textOf(form, "fail"));
    if (!lines.length) return wrong("Write what can go wrong", "fail");
    const at = steps.findIndex((step) => step.id === textOf(form, "where"));
    const step = steps[at];
    if (step) return saveStep({ ...place, ...step, at, fails: [...step.fails, ...lines] }, { said: `Added it to step ${at + 1}`, undo: { ...place, ...step, at } });
    return saveWorkflow({ product: place.product, id, fails: [...fails, ...lines] }, { said: "Added it", undo: { product: place.product, id, fails } });
  }

  const step: Form = { ...shared, fields: stepFields({}, actors, steps, steps.length, services), action: "Add step", save: addStep };
  const fail: Form = {
    ...shared,
    fields: [
      { kind: "words", name: "fail", label: "What can go wrong", hint: "one per line", rows: 3, example: "e.g. The password is wrong." },
      { kind: "choice", name: "where", label: "Where", options: steps.map(({ id, does }, i) => ({ id, name: `Step ${i + 1}: ${cut(does)}` })), none: "Anywhere in the workflow" },
    ],
    action: "Add it",
    save: addFail,
  };
  return (
    <FormButton look="main" {...step} tabs={[{ name: "Step", form: step }, { name: "What can go wrong", form: fail }]}>
      <Icon name="plus" /> Add
    </FormButton>
  );
}
