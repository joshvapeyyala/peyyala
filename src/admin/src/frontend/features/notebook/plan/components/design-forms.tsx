"use client";

// The pop-ups that add and change a plan's system design: its parts, arrows,
// flows and key decisions
import { useRouter } from "next/navigation";
import {
  deletePlanArrow,
  deletePlanDecision,
  deletePlanFlow,
  deletePlanFlowStep,
  deletePlanPart,
  savePlanArrow,
  savePlanDecision,
  savePlanFlow,
  savePlanFlowStep,
  savePlanPart,
} from "@/backend/features/notebook/plans/design/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton, type Form, type PopUpForm } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded, type Added } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { plural } from "../../../../lib/format";
import { arrowName, HOW_OPTIONS, KIND_OPTIONS, KINDS, stopsWith, type Arrow, type Decision, type Design, type Flow, type FlowStep, type How, type Kind, type Part } from "../design";
import { itemOf } from "../features";
import { diagramHref } from "../links";
import type { Place } from "./feature-forms";

// ── Parts ──

type PartFacts = Pick<Part, "name" | "kind" | "does" | "tech" | "ifStops" | "whenBusy" | "dep">;
type Named = { id: string; name: string };
const partFields = ({ name, kind, does, tech, ifStops, whenBusy, dep }: PartFacts, dependencies: Named[]): Field[] => [
  { kind: "text", name: "name", label: "Name", value: name, max: 60, example: "e.g. Admin server", half: true },
  { kind: "choice", name: "kind", label: "Kind", value: kind, options: KIND_OPTIONS, half: true },
  { kind: "words", name: "does", label: "What it does", value: does, rows: 2, example: "What this part is responsible for" },
  { kind: "text", name: "tech", label: "Built with", hint: "optional", value: tech, max: 80, example: KINDS[kind].tech, half: true },
  { kind: "choice", name: "dep", label: "Same as dependency", value: dep, options: dependencies, none: "None", half: true },
  { kind: "text", name: "ifStops", label: "If it stops working", value: ifStops, max: 300, example: "What breaks, and what people see" },
  { kind: "text", name: "whenBusy", label: "When it gets busy", hint: "optional", value: whenBusy, max: 300, example: "e.g. add more copies behind a load balancer" },
];
const readPart = (form: FormData): PartFacts => ({
  name: textOf(form, "name"),
  kind: textOf(form, "kind") as Kind,
  does: textOf(form, "does"),
  tech: textOf(form, "tech"),
  ifStops: textOf(form, "ifStops"),
  whenBusy: textOf(form, "whenBusy"),
  dep: textOf(form, "dep"),
});

function addPartForm(plan: Place, dependencies: Named[], added: Added): Form {
  async function add(form: FormData) {
    const facts = readPart(form);
    const answer = await send(savePlanPart, { plan: plan.id, ...facts });
    if (answer.hasError) return answer;
    added(`Added ${facts.name}`, undefined, () => send(deletePlanPart, { plan: plan.id, id: answer.data.id }));
    return answer;
  }

  return {
    title: "Add a part",
    about: "A big piece of the system. It goes in the first free place; drag it where it belongs.",
    fields: partFields({ name: "", kind: "api", does: null, tech: null, ifStops: null, whenBusy: null, dep: null }, dependencies),
    action: "Add part",
    save: add,
  };
}

/** What else stops with it, said in a line */
function stopsLine(parts: Part[], arrows: Arrow[], part: Part) {
  const names = [...stopsWith(arrows, part.id)].map((id) => parts.find((other) => other.id === id)?.name).filter(Boolean);
  return names.length ? `If it stops, ${names.join(", ")} ${names.length === 1 ? "stops" : "stop"} working too.` : "Nothing else stops working when it stops.";
}

/** The pop-up for a part: change it, or delete it with its arrows */
export function usePartForm(plan: Place, part: Part, { parts, arrows, dependencies }: Pick<Design, "parts" | "arrows" | "dependencies">): PopUpForm {
  const { save } = useSave(savePlanPart);
  const { removeSoon } = useNotice();
  const { id, name, kind, does, tech, ifStops, whenBusy, dep } = part;
  const place = { plan: plan.id, id };
  const own = arrows.filter(({ from, to }) => from === id || to === id).length;
  return {
    title: name,
    about: `${KINDS[kind].name}. ${stopsLine(parts, arrows, part)}`,
    fields: partFields(part, dependencies),
    save: (form) => save({ ...place, ...readPart(form) }, { said: "Saved the part", undo: { ...place, name, kind, does, tech, ifStops, whenBusy, dep: dep ?? "" } }),
    remove: { name: own ? `Delete it and its ${plural(own, "arrow")}` : "Delete part", run: () => removeSoon({ item: itemOf(plan.id, id), text: `Deleted ${name}`, remove: () => send(deletePlanPart, place) }) },
  };
}

/** Moves a part in the drawing, with Undo */
export function useMovePart(plan: Place) {
  const { save } = useSave(savePlanPart);
  return (part: Part, x: number, y: number) => save({ plan: plan.id, id: part.id, x, y }, { said: `Moved ${part.name}`, undo: { plan: plan.id, id: part.id, x: part.x, y: part.y } });
}

// ── Arrows ──

type ArrowFacts = Pick<Arrow, "from" | "to" | "how" | "what" | "note">;
const arrowFields = ({ from, to, how, what, note }: ArrowFacts, parts: Part[]): Field[] => {
  const options = parts.map(({ id, name }) => ({ id, name }));
  return [
    { kind: "choice", name: "from", label: "From", value: from, options, half: true },
    { kind: "choice", name: "to", label: "To", value: to, options, half: true },
    { kind: "choice", name: "how", label: "How", value: how, options: HOW_OPTIONS },
    { kind: "text", name: "what", label: "What goes along it", hint: "a few words, shown on the arrow", value: what, max: 80, example: "e.g. pages, changes" },
    { kind: "words", name: "note", label: "Notes", hint: "optional", value: note, rows: 2, example: "e.g. retries 3 times, times out after 5s" },
  ];
};
const readArrow = (form: FormData): ArrowFacts => ({ from: textOf(form, "from"), to: textOf(form, "to"), how: textOf(form, "how") as How, what: textOf(form, "what"), note: textOf(form, "note") });

function addArrowForm(plan: Place, parts: Part[], added: Added): Form {
  async function add(form: FormData) {
    const facts = readArrow(form);
    const answer = await send(savePlanArrow, { plan: plan.id, ...facts });
    if (answer.hasError) return answer;
    added(`Added the arrow ${arrowName(parts, facts)}`, undefined, () => send(deletePlanArrow, { plan: plan.id, id: answer.data.id }));
    return answer;
  }

  return { title: "Add an arrow", about: "One part talking to another.", fields: arrowFields({ from: parts[0].id, to: parts[1].id, how: "call", what: null, note: null }, parts), action: "Add arrow", save: add };
}

/** The pop-up for an arrow: change it, or delete it and its flow steps */
export function useArrowForm(plan: Place, arrow: Arrow, { parts, flows }: { parts: Part[]; flows: Flow[] }): PopUpForm {
  const { save } = useSave(savePlanArrow);
  const { removeSoon } = useNotice();
  const { id, from, to, how, what, note } = arrow;
  const place = { plan: plan.id, id };
  const inFlows = flows.filter(({ steps }) => steps.some(({ arrowId }) => arrowId === id)).map(({ name }) => name);
  return {
    title: arrowName(parts, arrow),
    about: inFlows.length ? `A step in ${inFlows.join(", ")}.` : "Not a step in any flow yet.",
    fields: arrowFields(arrow, parts),
    save: (form) => save({ ...place, ...readArrow(form) }, { said: "Saved the arrow", undo: { ...place, from, to, how, what, note } }),
    remove: { name: inFlows.length ? "Delete it and its flow steps" : "Delete arrow", run: () => removeSoon({ item: itemOf(plan.id, id), text: "Deleted the arrow", remove: () => send(deletePlanArrow, place) }) },
  };
}

// ── Flows ──

const flowFields = (name: string): Field[] => [{ kind: "text", name: "name", label: "Name", hint: "what someone does", value: name, max: 120, example: "e.g. Sign in" }];

function addFlowForm(plan: Place, added: Added): Form {
  async function add(form: FormData) {
    const name = textOf(form, "name");
    const answer = await send(savePlanFlow, { plan: plan.id, name });
    if (answer.hasError) return answer;
    added(`Added ${name}`, diagramHref(plan.slug, answer.data.id), () => send(deletePlanFlow, { plan: plan.id, id: answer.data.id }));
    return answer;
  }

  return { title: "Add a flow", about: "One thing someone does. Its steps go along the arrows, in order.", fields: flowFields(""), action: "Add flow", save: add };
}

const cut = (text: string) => (text.length > 52 ? `${text.slice(0, 50)}…` : text);

/** Where a step can go, said by the step it would follow. Counted without the step itself. */
function places(steps: FlowStep[], name: (step: FlowStep) => string, step?: FlowStep) {
  const others = steps.filter((other) => other !== step);
  return Array.from({ length: others.length + 1 }, (_, at) => ({
    id: String(at),
    name: `${at + 1}. ${!others.length ? "The first step" : at ? `After: ${cut(name(others[at - 1]))}` : `At the start, before: ${cut(name(others[0]))}`}`,
  }));
}

type StepsProps = { plan: Place; flow: Flow; parts: Part[]; arrows: Arrow[] };

function stepFields({ flow, parts, arrows }: StepsProps, step: Partial<FlowStep>, at: number): Field[] {
  const name = (other: FlowStep) => other.say ?? arrowName(parts, arrows.find(({ id }) => id === other.arrowId) ?? { from: "", to: "" });
  return [
    { kind: "choice", name: "arrowId", label: "Along the arrow", value: step.arrowId ?? arrows[0]?.id, options: arrows.map((arrow) => ({ id: arrow.id, name: `${arrowName(parts, arrow)}${arrow.what ? ` (${arrow.what})` : ""}` })) },
    { kind: "text", name: "say", label: "What happens", value: step.say, max: 300, example: "e.g. The server checks it's you and saves the row" },
    { kind: "choice", name: "at", label: step.id ? "Move to" : "Put it", value: String(at), options: places(flow.steps, name, step.id ? (step as FlowStep) : undefined) },
  ];
}
const readStep = (form: FormData) => ({ arrowId: textOf(form, "arrowId"), say: textOf(form, "say"), at: Number(textOf(form, "at")) });

function addStepForm(props: StepsProps, added: Added): Form {
  const { plan, flow } = props;
  const place = { plan: plan.id, flow: flow.id };

  async function add(form: FormData) {
    const answer = await send(savePlanFlowStep, { ...place, ...readStep(form) });
    if (answer.hasError) return answer;
    added("Added the step", undefined, () => send(deletePlanFlowStep, { ...place, id: answer.data.id }));
    return answer;
  }

  return { title: "Add a step", about: `A step in ${flow.name}: what goes along one arrow.`, fields: stepFields(props, {}, flow.steps.length), action: "Add step", save: add };
}

/** The one Edit on the design, once a flow is picked: the flow, or any of its steps */
export function EditFlow(props: StepsProps) {
  const { plan, flow, parts, arrows } = props;
  const { save } = useSave(savePlanFlow);
  const { save: saveStep } = useSave(savePlanFlowStep);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, name, steps } = flow;
  const place = { plan: plan.id, id };

  function remove() {
    router.push(diagramHref(plan.slug), { scroll: false });
    removeSoon({ item: itemOf(plan.id, id), text: `Deleted ${name}`, remove: () => send(deletePlanFlow, place), back: () => router.push(diagramHref(plan.slug, id), { scroll: false }) });
  }

  const flowForm: Form = {
    title: "Edit the flow",
    fields: flowFields(name),
    save: (form) => save({ ...place, name: textOf(form, "name") }, { said: "Saved the flow", undo: { ...place, name } }),
    remove: { name: "Delete flow", run: remove },
  };
  const stepForm = (step: FlowStep, at: number): Form => {
    const own = { plan: plan.id, flow: id, id: step.id };
    return {
      title: `Edit step ${at + 1}`,
      fields: stepFields(props, step, at),
      save: (form) => saveStep({ ...own, ...readStep(form) }, { said: `Saved step ${at + 1}`, undo: { ...own, arrowId: step.arrowId, say: step.say, at } }),
      remove: { name: "Delete step", run: () => removeSoon({ item: itemOf(plan.id, id, step.id), text: `Deleted step ${at + 1}`, remove: () => send(deletePlanFlowStep, own) }) },
    };
  };

  const tabs = [
    { name: `The flow: ${name}`, form: flowForm },
    ...steps.map((step, at) => ({ group: "Steps", name: `${at + 1}. ${cut(step.say ?? arrowName(parts, arrows.find((arrow) => arrow.id === step.arrowId) ?? { from: "", to: "" }))}`, item: itemOf(plan.id, id, step.id), form: stepForm(step, at) })),
  ];
  return (
    <FormButton {...flowForm} {...(tabs.length > 1 && { tabs, pick: "What to edit" })}>
      <Icon name="edit" /> Edit flow
    </FormButton>
  );
}

/** The one Add on the design. Arrows and flows need two parts; a step needs a flow picked and an arrow to go along. */
export function AddToDesign({ plan, design, flow }: { plan: Place; design: Design; flow?: Flow }) {
  const added = useAdded();
  const { parts, arrows, dependencies } = design;
  const part = addPartForm(plan, dependencies, added);
  const tabs = [
    { name: "Part", form: part },
    ...(parts.length > 1
      ? [
          { name: "Arrow", form: addArrowForm(plan, parts, added) },
          { name: "Flow", form: addFlowForm(plan, added) },
        ]
      : []),
    ...(flow && arrows.length ? [{ name: "Step", form: addStepForm({ plan, flow, parts, arrows }, added) }] : []),
  ];
  return (
    <FormButton look="main" {...part} tabs={tabs.length > 1 ? tabs : undefined}>
      <Icon name="plus" /> Add
    </FormButton>
  );
}

// ── Key decisions ──

type DecisionFacts = Pick<Decision, "chose" | "why" | "insteadOf">;
const decisionFields = ({ chose, why, insteadOf }: DecisionFacts): Field[] => [
  { kind: "text", name: "chose", label: "We chose", value: chose, max: 200, example: "e.g. One database, with a schema for each app" },
  { kind: "words", name: "why", label: "Because", value: why, rows: 3, example: "What made it the right choice" },
  { kind: "text", name: "insteadOf", label: "Instead of", hint: "what else you could have done", value: insteadOf, max: 300, example: "e.g. A database for each app" },
];
const readDecision = (form: FormData): DecisionFacts => ({ chose: textOf(form, "chose"), why: textOf(form, "why"), insteadOf: textOf(form, "insteadOf") });

export function AddDecision({ plan }: { plan: Place }) {
  const added = useAdded();

  async function add(form: FormData) {
    const answer = await send(savePlanDecision, { plan: plan.id, ...readDecision(form) });
    if (answer.hasError) return answer;
    added("Added the decision", undefined, () => send(deletePlanDecision, { plan: plan.id, id: answer.data.id }));
    return answer;
  }

  return (
    <FormButton look="main" title="Add a decision" about="A big choice, and why, so whoever works on it next knows." fields={decisionFields({ chose: "", why: null, insteadOf: null })} action="Add decision" save={add}>
      <Icon name="plus" /> Add decision
    </FormButton>
  );
}

/** Edit's pop-up, in a decision's details */
export function useDecisionForm(plan: Place) {
  const { save } = useSave(savePlanDecision);
  const { removeSoon } = useNotice();
  return (decision: Decision): Form => {
    const { id, chose, why, insteadOf } = decision;
    const place = { plan: plan.id, id };
    return {
      title: "Edit the decision",
      fields: decisionFields(decision),
      save: (form) => save({ ...place, ...readDecision(form) }, { said: "Saved the decision", undo: { ...place, chose, why, insteadOf } }),
      remove: { name: "Delete decision", run: () => removeSoon({ item: itemOf(plan.id, id), text: "Deleted the decision", remove: () => send(deletePlanDecision, place) }) },
    };
  };
}
