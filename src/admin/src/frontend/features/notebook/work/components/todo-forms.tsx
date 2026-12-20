"use client";

// The pop-ups that add and change to-dos
import { usePathname, useRouter } from "next/navigation";
import { deleteTodo, saveTodo } from "@/backend/features/notebook/work/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { send, useSave } from "../../../../components/ui/use-save";
import type { Choices, TodoChoices } from "../choices";
import { TODO_PAGE, todoCode, todoHref } from "../links";
import { STATUS, URGENCY, type Urgency } from "../statuses";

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
  const { say } = useNotice();
  const router = useRouter();
  const here = usePathname();

  async function add(form: FormData) {
    const facts = factsOf(form);
    const answer = await send(saveTodo, { ...facts, started });
    if (answer.hasError) return answer;
    const { id, no } = answer.data;
    router.push(todoHref(no));
    say({
      text: `Added ${todoCode(no)}`,
      undo: async () => {
        router.push(here);
        const undone = await send(deleteTodo, { id });
        say({ text: undone.hasError ? undone.error.message : "Undone", bad: undone.hasError });
      },
    });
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

export function EditTodo({ todo, choices }: { todo: EditableTodo; choices: Choices }) {
  const { save } = useSave(saveTodo);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, no, title, note, urgency, categoryId, source, dueOn, notBefore } = todo;

  function remove() {
    router.push(TODO_PAGE);
    removeSoon({ item: id, text: `Deleted ${todoCode(no)}`, remove: () => send(deleteTodo, { id }), back: () => router.push(todoHref(no)) });
  }

  return (
    <FormButton
      title={`Edit ${todoCode(no)}`}
      about="Why it matters, the steps and the rest are edited where they are, on the page."
      fields={factFields(todo, choices)}
      save={(form) => save({ id, ...factsOf(form) }, { said: `Saved ${todoCode(no)}`, undo: { id, title, note, urgency, categoryId, source, dueOn, notBefore } })}
      remove={{ name: "Delete to-do", run: remove }}
    >
      <Icon name="edit" /> Edit to-do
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

type PartFormProps = { todo: EditableTodo; part: "why" | "steps" | "needs" | "topics"; choices: TodoChoices };

/** The button beside a part of a to-do's page: Edit, or Write or Pick when it's empty */
export function EditTodoPart({ todo, part, choices }: PartFormProps) {
  const { save } = useSave(saveTodo);
  const { id, no, why, steps, needs, topics } = todo;
  const parts = {
    why: {
      title: "Why it matters",
      empty: "Write",
      field: { kind: "words", name: "why", label: "What goes wrong if it waits", value: why, rows: 5 },
      read: (form) => ({ why: textOf(form, "why") }),
      before: { why },
    },
    steps: {
      title: "Steps",
      empty: "Write",
      field: { kind: "words", name: "steps", label: "One step per line", value: steps.map(({ text }) => text).join("\n"), rows: 6 },
      read: (form) => ({ steps: stepsOf(textOf(form, "steps"), steps) }),
      before: { steps },
    },
    needs: {
      title: "Needs first",
      about: "To-dos that have to be done before this one can start.",
      empty: "Pick",
      field: {
        kind: "picks",
        name: "needs",
        label: "To-dos",
        value: needs,
        groups: choices.needs.map(({ status, todos }) => ({ name: STATUS[status].name, options: todos.map((other) => ({ id: other.id, name: `${todoCode(other.no)} ${other.title}` })) })),
        empty: "There's no other to-do it could need.",
      },
      read: (form) => ({ needs: form.getAll("needs").map(String) }),
      before: { needs },
    },
    topics: {
      title: "Read first",
      about: "Topics from Learn to read before you start.",
      empty: "Pick",
      field: { kind: "picks", name: "topics", label: "Topics", value: topics, groups: choices.topics, empty: "There are no topics in Learn yet." },
      read: (form) => ({ topics: form.getAll("topics").map(String) }),
      before: { topics },
    },
  } satisfies Record<PartFormProps["part"], { title: string; about?: string; empty: string; field: Field; read: (form: FormData) => object; before: object }>;

  const { title, empty, field, read, before, ...rest } = parts[part];
  return (
    <FormButton
      look="small"
      label={`${title}: edit`}
      title={title}
      about={"about" in rest ? rest.about : undefined}
      fields={[field]}
      save={(form) => save({ id, ...read(form) }, { said: `Saved in ${todoCode(no)}`, undo: { id, ...before } })}
    >
      {todo[part]?.length ? "Edit" : empty}
    </FormButton>
  );
}
