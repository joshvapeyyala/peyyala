"use client";

// The pop-ups that add and change to-dos
import { useRouter } from "next/navigation";
import { deleteTodo, saveTodo } from "@/backend/features/notebook/work/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton, type PopUpForm } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { changesIn, ticked } from "../../../../lib/changes";
import type { Choices, TodoChoices } from "../choices";
import { TODO_PAGE, todoCode, todoHref } from "../links";
import { STATUS, URGENCY, type Urgency } from "../statuses";
import { TODO_PARTS } from "../todo-parts";
import { useAddEntry, type EntryTodo } from "./entry-forms";
import { partFields, readPart } from "../../components/part-fields";

export type EditableTodo = {
  id: string;
  no: number;
  title: string;
  note: string | null;
  urgency: Urgency;
  categoryId: string | null;
  source: string | null;
  why: string | null;
  steps: { text: string; done: boolean }[];
  needs: string[];
  topics: string[];
  dueOn: string | null;
  notBefore: string | null;
};

type Facts = Pick<EditableTodo, "title" | "note" | "urgency" | "categoryId" | "source" | "dueOn" | "notBefore">;

const NEW: Facts = { title: "", note: null, urgency: "whenever", categoryId: null, source: "You", dueOn: null, notBefore: null };

const urgencies = Object.entries(URGENCY).map(([id, { name }]) => ({ id, name }));

const factFields = (todo: Facts, { categories }: Choices): Field[] => [
  { kind: "text", name: "title", label: "What to do", value: todo.title, max: 120, example: "e.g. Test a restore" },
  { kind: "text", name: "note", label: "A note", hint: "one line, optional", value: todo.note, max: 160 },
  { kind: "choice", name: "urgency", label: "How urgent", half: true, value: todo.urgency, options: urgencies },
  { kind: "choice", name: "categoryId", label: "Area", half: true, value: todo.categoryId, options: categories, none: "No area" },
  { kind: "day", name: "dueOn", label: "Due", hint: "optional", half: true, value: todo.dueOn },
  { kind: "day", name: "notBefore", label: "Not before", hint: "optional", half: true, value: todo.notBefore },
  { kind: "text", name: "source", label: "From", hint: "where it came from", value: todo.source, max: 60, example: "e.g. Mail checks" },
];

const factsOf = (form: FormData): Facts => ({
  title: textOf(form, "title"),
  note: textOf(form, "note"),
  urgency: textOf(form, "urgency") as Urgency,
  categoryId: textOf(form, "categoryId"),
  source: textOf(form, "source"),
  dueOn: textOf(form, "dueOn"),
  notBefore: textOf(form, "notBefore"),
});

export function AddTodo({ choices, started }: { choices: Choices; /** It starts in progress */ started?: boolean }) {
  const added = useAdded();

  async function add(form: FormData) {
    const facts = factsOf(form);
    const answer = await send(saveTodo, { ...facts, started });
    if (answer.hasError) return answer;
    const { id, no } = answer.data;
    added(`Added ${todoCode(no)}`, todoHref(no), () => send(deleteTodo, { id }));
    return answer;
  }

  return (
    <FormButton
      look="main"
      title="Add a to-do"
      about={started ? "It starts in progress." : "It slots into your order by how urgent it is. Move it after."}
      fields={factFields(NEW, choices)}
      action="Add to-do"
      save={add}
    >
      <Icon name="plus" /> Add to-do
    </FormButton>
  );
}

/** Steps as lines. One whose words stay the same keeps its tick. */
const stepsOf = (text: string, before: EditableTodo["steps"]) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({ text: line, done: before.some((step) => step.text === line && step.done) }));

/** Everything a to-do says, in one form. What's long to pick from is folded away. */
const allFields = (todo: EditableTodo, choices: TodoChoices): Field[] => [
  ...factFields(todo, choices),
  { kind: "words", name: "why", label: "Why it matters", hint: "what goes wrong if it waits", value: todo.why, rows: 4 },
  { kind: "words", name: "steps", label: "Steps", hint: "one per line", value: todo.steps.map(({ text }) => text).join("\n"), rows: 6 },
  {
    kind: "fold",
    name: "needsFold",
    label: "Needs first",
    hint: `${todo.needs.length} picked`,
    about: "To-dos that have to be done before this one can start.",
    fields: [
      {
        kind: "picks",
        name: "needs",
        label: "To-dos",
        value: todo.needs,
        groups: choices.needs.map(({ status, todos }) => ({ name: STATUS[status].name, options: todos.map(({ id, no, title }) => ({ id, name: `${todoCode(no)} ${title}` })) })),
        empty: "There's no other to-do it could need.",
      },
    ],
  },
  {
    kind: "fold",
    name: "topicsFold",
    label: "Read first",
    hint: `${todo.topics.length} picked`,
    about: "Topics from Learn to read before you start.",
    fields: [{ kind: "picks", name: "topics", label: "Topics", value: todo.topics, groups: choices.topics, empty: "There are no topics in Learn yet." }],
  },
];

export function EditTodo({ todo, choices }: { todo: EditableTodo; choices: TodoChoices }) {
  const { save } = useSave(saveTodo);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, no, title, note, urgency, categoryId, source, dueOn, notBefore, why, needs, topics } = todo;
  const steps = todo.steps.map(({ text, done }) => ({ text, done }));

  function remove() {
    router.push(TODO_PAGE);
    removeSoon({ item: id, text: `Deleted ${todoCode(no)}`, remove: () => send(deleteTodo, { id }), back: () => router.push(todoHref(no)) });
  }

  function saveAll(form: FormData) {
    const { before, after } = changesIn<Omit<EditableTodo, "id" | "no">>(
      { title, note, urgency, categoryId, source, dueOn, notBefore, why, steps, needs, topics },
      { ...factsOf(form), why: textOf(form, "why"), steps: stepsOf(textOf(form, "steps"), steps), needs: ticked(form, "needs", needs), topics: ticked(form, "topics", topics) },
    );
    return save({ id, ...after }, { said: `Saved ${todoCode(no)}`, undo: { id, ...before } });
  }

  return (
    <FormButton kicker={`Editing ${todoCode(no)}`} title={title} fields={allFields(todo, choices)} save={saveAll} remove={{ name: "Delete to-do", run: remove }}>
      <Icon name="edit" /> Edit to-do
    </FormButton>
  );
}

/** Add on a to-do's page: a part it doesn't have yet, or a log entry about it */
export function AddToTodo({ todo, choices }: { todo: EditableTodo & EntryTodo; choices: Choices }) {
  const { save } = useSave(saveTodo);
  const entryForm = useAddEntry(choices, todo);
  const { id, no, why, steps } = todo;
  const missing = TODO_PARTS.filter((part) => !todo[part.id]?.length);
  const title = `Add to ${todoCode(no)}`;

  async function addPart(form: FormData) {
    const { part, words, problem } = readPart(form, missing);
    if (problem) return problem;
    const [after, before] = part.id === "steps" ? [{ steps: stepsOf(words, []) }, { steps }] : [{ why: words }, { why }];
    return save({ id, ...after }, { said: `Added ${part.title}`, undo: { id, ...before } });
  }

  const log: Omit<PopUpForm, "tabs"> = { ...entryForm, title, about: "A log entry of what you did and why, so you can explain it later." };
  const part: Omit<PopUpForm, "tabs"> | undefined = missing.length ? { title, about: "A part that isn't written yet, or a log entry of what you did.", fields: partFields(missing), action: "Add", save: addPart } : undefined;
  const form = part ? { ...part, tabs: [{ name: "Part", form: part }, { name: "Log entry", form: log }] } : log;

  return (
    <FormButton look="main" {...form}>
      <Icon name="plus" /> Add
    </FormButton>
  );
}
