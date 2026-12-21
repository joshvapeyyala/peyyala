"use client";

// The pop-ups that add and change a product's workflows and their steps
import { useRouter } from "next/navigation";
import { deleteProductStep, deleteProductWorkflow, saveProductStep, saveProductWorkflow } from "@/backend/features/notebook/products/workflows/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { workflowGroupHref, workflowHref } from "../links";
import { itemOf, type Named } from "../topics";
import { toLines, type Step, type Workflow } from "../workflows";
import type { Place } from "./topic-forms";

const GAPS = "put what you don't know yet [in square brackets]";

type Facts = Pick<Workflow, "name" | "oneLine" | "groupId">;
const nameFields = ({ name, oneLine, groupId }: Facts, groups: Named[]): Field[] => [
  { kind: "text", name: "name", label: "Workflow", value: name, max: 120, example: "e.g. Log in" },
  { kind: "text", name: "oneLine", label: "What it gets done", hint: "one line, optional", value: oneLine, max: 160, example: "e.g. Someone at the clinic signs in." },
  { kind: "choice", name: "groupId", label: "Group", value: groupId, options: groups },
];
const readNames = (form: FormData): Facts => ({ name: textOf(form, "name"), oneLine: textOf(form, "oneLine"), groupId: textOf(form, "groupId") });

/** groups: where it can go. groupId: the one picked when it opens. */
export function AddWorkflow({ product, groups, groupId = groups[0].id }: { product: Place; groups: Named[]; groupId?: string; topics?: Named[] }) {
  const added = useAdded();

  async function add(form: FormData) {
    const facts = readNames(form);
    const answer = await send(saveProductWorkflow, { product: product.id, ...facts });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added(`Added ${facts.name}`, workflowHref(product.slug, id), () => send(deleteProductWorkflow, { product: product.id, id }));
    return answer;
  }

  return (
    <FormButton look="main" title="Add a workflow" about="Its steps are written on its page." fields={nameFields({ name: "", oneLine: null, groupId }, groups)} action="Add workflow" save={add}>
      <Icon name="plus" /> Add workflow
    </FormButton>
  );
}

type Picks = { name: string; options: Named[] }[];
type Choices = { groups: Named[]; topics: Picks; services: Picks };

export function EditWorkflow({ product, workflow, choices }: { product: Place; workflow: Workflow; choices: Choices }) {
  const { save } = useSave(saveProductWorkflow);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, name, oneLine, groupId, start, end, fails, topics } = workflow;
  const place = { product: product.id, id };
  const fields: Field[] = [
    ...nameFields(workflow, choices.groups),
    { kind: "words", name: "start", label: "Starts when", hint: GAPS, value: start, rows: 2, example: "e.g. They open the app and click Log in." },
    { kind: "words", name: "end", label: "Ends with", hint: GAPS, value: end, rows: 2, example: "e.g. They see their dashboard." },
    { kind: "words", name: "fails", label: "Anything else that can go wrong", hint: "one per line; what goes wrong at a step goes on the step", value: fails.join("\n"), rows: 3 },
    { kind: "picks", name: "topics", label: "Related topics", value: topics, groups: choices.topics, empty: "This product has no topics yet." },
  ];

  function remove() {
    router.push(workflowGroupHref(product.slug, groupId));
    removeSoon({ item: itemOf(product.id, id), text: `Deleted ${name}`, remove: () => send(deleteProductWorkflow, place), back: () => router.push(workflowHref(product.slug, id)) });
  }

  return (
    <FormButton
      title="Edit the workflow"
      about="Its steps are edited where they are, on the page."
      fields={fields}
      save={(form) =>
        save(
          { ...place, ...readNames(form), start: textOf(form, "start"), end: textOf(form, "end"), fails: toLines(textOf(form, "fails")), topics: form.getAll("topics").map(String) },
          { said: "Saved the workflow", undo: { ...place, name, oneLine, groupId, start, end, fails, topics } },
        )
      }
      remove={{ name: "Delete workflow", run: remove }}
    >
      <Icon name="edit" /> Edit workflow
    </FormButton>
  );
}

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

type StepsProps = { place: WorkflowPlace; actors: Named[]; steps: Step[]; /** What a step can use, from Stack */ services: Picks };

export function AddStep({ place, actors, steps, services }: StepsProps) {
  const added = useAdded();

  async function add(form: FormData) {
    const answer = await send(saveProductStep, { ...place, ...readStep(form) });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added("Added the step", undefined, () => send(deleteProductStep, { ...place, id }));
    return answer;
  }

  return (
    <FormButton look="main" title="Add a step" about="Who does what, one thing at a time." fields={stepFields({}, actors, steps, steps.length, services)} action="Add step" save={add}>
      <Icon name="plus" /> Add step
    </FormButton>
  );
}

export function EditStep({ place, step, number, actors, steps, services }: StepsProps & { step: Step; number: number }) {
  const { save } = useSave(saveProductStep);
  const { removeSoon } = useNotice();
  const { id, by, does, how, fails, uses } = step;
  return (
    <FormButton
      look="small"
      label={`Edit step ${number}`}
      title={`Edit step ${number}`}
      fields={stepFields(step, actors, steps, number - 1, services)}
      save={(form) => save({ ...place, id, ...readStep(form) }, { said: `Saved step ${number}`, undo: { ...place, id, by, does, how, fails, uses, at: number - 1 } })}
      remove={{ name: "Delete step", run: () => removeSoon({ item: itemOf(place.product, place.workflow, id), text: `Deleted step ${number}`, remove: () => send(deleteProductStep, { ...place, id }) }) }}
    >
      Edit
    </FormButton>
  );
}
