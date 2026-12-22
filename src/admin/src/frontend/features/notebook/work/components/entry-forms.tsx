"use client";

// The pop-ups that add and change log entries
import { useRouter } from "next/navigation";
import { deleteLogEntry, saveLogEntry } from "@/backend/features/notebook/work/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton, type PopUpForm } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { changesIn, ticked } from "../../../../lib/changes";
import type { Choices } from "../choices";
import { ENTRY_PARTS, type EntryPart } from "../entry-parts";
import { entryHref, LOG_PAGE, todoCode } from "../links";
import { partFields, readPart } from "../../components/part-fields";

export type EditableEntry = { id: string; day: string; title: string; categoryId: string | null; todoId: string | null; topics: string[] } & Record<EntryPart, string | null>;

type Facts = Pick<EditableEntry, "day" | "title" | "categoryId" | "todoId">;

const factFields = (entry: Facts, { categories, todos }: Choices): Field[] => [
  { kind: "text", name: "title", label: "What you did", hint: "as a title", value: entry.title, max: 120, example: "e.g. Moved MX to SES" },
  { kind: "day", name: "day", label: "Date", half: true, value: entry.day },
  { kind: "choice", name: "categoryId", label: "Area", half: true, value: entry.categoryId, options: categories, none: "No area" },
  { kind: "choice", name: "todoId", label: "For the to-do", hint: "optional", value: entry.todoId, options: todos.map(({ id, no, title }) => ({ id, name: `${todoCode(no)} ${title}` })), none: "No to-do" },
];

const PARTS = ENTRY_PARTS.map(({ id }) => id);
const wordFields = (entry?: EditableEntry): Field[] => ENTRY_PARTS.map(({ id, title, example }) => ({ kind: "words", name: id, label: title, value: entry?.[id], example }));

const read = <Name extends string>(form: FormData, names: readonly Name[]) => Object.fromEntries(names.map((name) => [name, textOf(form, name)])) as Record<Name, string>;
const FACTS = ["day", "title", "categoryId", "todoId"] as const;

/** The to-do an entry is written for */
export type EntryTodo = { id: string; no: number; title: string; categoryId: string | null; topics: string[]; doneOn: string | null };

/** The form that adds an entry. todo: filled in for that to-do. */
export function useAddEntry(choices: Choices, todo?: EntryTodo): Omit<PopUpForm, "tabs"> {
  const added = useAdded();
  const start: Facts = { day: todo?.doneOn ?? choices.today, title: todo?.title ?? "", categoryId: todo?.categoryId ?? null, todoId: todo?.id ?? null };

  async function add(form: FormData) {
    const answer = await send(saveLogEntry, { ...read(form, [...FACTS, ...PARTS]), topics: todo?.topics });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added("Added to the log", entryHref(id), () => send(deleteLogEntry, { id }));
    return answer;
  }

  return {
    title: todo ? "Write why" : "Add a log entry",
    about: todo ? `What you did for ${todoCode(todo.no)} and why, so you can explain it later.` : "What you did, why, and what else you looked at.",
    fields: [...factFields(start, choices), ...wordFields()],
    action: "Add entry",
    save: add,
  };
}

export function AddEntry({ choices, todo }: { choices: Choices; /** Write why: the to-do it's for */ todo?: EntryTodo }) {
  const form = useAddEntry(choices, todo);
  return (
    <FormButton look={todo ? "small" : "main"} {...form}>
      {todo ? (
        "Write why"
      ) : (
        <>
          <Icon name="plus" /> Add entry
        </>
      )}
    </FormButton>
  );
}

/** Everything an entry says, in one form */
export function EditEntry({ entry, choices }: { entry: EditableEntry; choices: Choices }) {
  const { save } = useSave(saveLogEntry);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, day, title, categoryId, todoId, what, why, instead, topics } = entry;
  const fields: Field[] = [
    ...factFields(entry, choices),
    ...wordFields(entry),
    {
      kind: "fold",
      name: "topicsFold",
      label: "Topics",
      hint: `${topics.length} picked`,
      about: "Topics from Learn that this entry is about.",
      fields: [{ kind: "picks", name: "topics", label: "Topics", value: topics, groups: choices.topics, empty: "There are no topics in Learn yet." }],
    },
  ];

  function remove() {
    router.push(LOG_PAGE);
    removeSoon({ item: id, text: "Deleted the log entry", remove: () => send(deleteLogEntry, { id }), back: () => router.push(entryHref(id)) });
  }

  function saveAll(form: FormData) {
    const { before, after } = changesIn<Omit<EditableEntry, "id">>(
      { day, title, categoryId, todoId, what, why, instead, topics },
      { ...read(form, [...FACTS, ...PARTS]), topics: ticked(form, "topics", topics) },
    );
    return save({ id, ...after }, { said: "Saved the log entry", undo: { id, ...before } });
  }

  return (
    <FormButton kicker="Editing the entry" title={title} fields={fields} save={saveAll} remove={{ name: "Delete entry", run: remove }}>
      <Icon name="edit" /> Edit entry
    </FormButton>
  );
}

/** Add on an entry's page: a part that isn't written yet. Nothing once all are. */
export function AddToEntry({ entry }: { entry: EditableEntry }) {
  const { save } = useSave(saveLogEntry);
  const { id } = entry;
  const missing = ENTRY_PARTS.filter((part) => !entry[part.id]);
  if (!missing.length) return null;

  async function addPart(form: FormData) {
    const { part, words, problem } = readPart(form, missing);
    return problem ?? save({ id, [part.id]: words }, { said: `Added ${part.title}`, undo: { id, [part.id]: entry[part.id] } });
  }

  return (
    <FormButton look="main" title="Add to the entry" about="A part of it that isn't written yet." fields={partFields(missing)} action="Add" save={addPart}>
      <Icon name="plus" /> Add
    </FormButton>
  );
}
