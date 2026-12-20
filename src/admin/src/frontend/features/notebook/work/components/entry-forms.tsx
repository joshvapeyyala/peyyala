"use client";

// The pop-ups that add and change log entries
import { usePathname, useRouter } from "next/navigation";
import { deleteLogEntry, saveLogEntry } from "@/backend/features/notebook/work/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { send, useSave } from "../../../../components/ui/use-save";
import type { Choices } from "../choices";
import { ENTRY_PARTS, type EntryPart } from "../entry-parts";
import { entryHref, LOG_PAGE, todoCode } from "../links";

export type EditableEntry = { id: string; day: string; title: string; categoryId: string | null; todoId: string | null; topics: string[] } & Record<EntryPart, string | null>;

type Facts = Pick<EditableEntry, "day" | "title" | "categoryId" | "todoId">;

const factFields = (entry: Facts, { categories, todos }: Choices): Field[] => [
  { kind: "text", name: "title", label: "What you did", hint: "as a title", value: entry.title, max: 120, example: "e.g. Moved MX to SES" },
  { kind: "day", name: "day", label: "Date", half: true, value: entry.day },
  { kind: "choice", name: "categoryId", label: "Area", half: true, value: entry.categoryId, options: categories, none: "No area" },
  { kind: "choice", name: "todoId", label: "For the to-do", hint: "optional", value: entry.todoId, options: todos.map(({ id, no, title }) => ({ id, name: `${todoCode(no)} ${title}` })), none: "No to-do" },
];

const partFields: Field[] = ENTRY_PARTS.map(({ id, title, example }) => ({ kind: "words", name: id, label: title, example }));

const read = <Name extends string>(form: FormData, names: readonly Name[]) => Object.fromEntries(names.map((name) => [name, textOf(form, name)])) as Record<Name, string>;
const FACTS = ["day", "title", "categoryId", "todoId"] as const;

type AddEntryProps = { choices: Choices; /** Write why: the to-do it's for */ todo?: { id: string; no: number; title: string; categoryId: string | null; topics: string[]; doneOn: string | null } };

export function AddEntry({ choices, todo }: AddEntryProps) {
  const { say } = useNotice();
  const router = useRouter();
  const here = usePathname();
  const start: Facts = { day: todo?.doneOn ?? choices.today, title: todo?.title ?? "", categoryId: todo?.categoryId ?? null, todoId: todo?.id ?? null };

  async function add(form: FormData) {
    const answer = await send(saveLogEntry, { ...read(form, [...FACTS, ...ENTRY_PARTS.map(({ id }) => id)]), topics: todo?.topics });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    router.push(entryHref(id));
    say({
      text: "Added to the log",
      undo: async () => {
        router.push(here);
        const undone = await send(deleteLogEntry, { id });
        say({ text: undone.hasError ? undone.error.message : "Undone", bad: undone.hasError });
      },
    });
    return answer;
  }

  return (
    <FormButton
      look={todo ? "small" : "main"}
      title={todo ? "Write why" : "Add a log entry"}
      about={todo ? `What you did for ${todoCode(todo.no)} and why, so you can explain it later.` : "What you did, why, and what else you looked at."}
      fields={[...factFields(start, choices), ...partFields]}
      action="Add entry"
      save={add}
    >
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

export function EditEntry({ entry, choices }: { entry: EditableEntry; choices: Choices }) {
  const { save } = useSave(saveLogEntry);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, day, title, categoryId, todoId } = entry;

  function remove() {
    router.push(LOG_PAGE);
    removeSoon({ item: id, text: "Deleted the log entry", remove: () => send(deleteLogEntry, { id }), back: () => router.push(entryHref(id)) });
  }

  return (
    <FormButton
      title="Edit the entry"
      about="What you did, why and the topics are edited where they are, on the page."
      fields={factFields(entry, choices)}
      save={(form) => save({ id, ...read(form, FACTS) }, { said: "Saved the log entry", undo: { id, day, title, categoryId, todoId } })}
      remove={{ name: "Delete entry", run: remove }}
    >
      <Icon name="edit" /> Edit entry
    </FormButton>
  );
}

/** The button beside What we did, Why or What else we looked at */
export function EditEntryPart({ entry, part }: { entry: EditableEntry; part: EntryPart }) {
  const { save } = useSave(saveLogEntry);
  const { title, example } = ENTRY_PARTS.find(({ id }) => id === part)!;
  return (
    <FormButton
      look="small"
      label={`${title}: edit`}
      title={title}
      fields={[{ kind: "words", name: part, label: example, value: entry[part], rows: 5 }]}
      save={(form) => save({ id: entry.id, [part]: textOf(form, part) }, { said: `Saved ${title}`, undo: { id: entry.id, [part]: entry[part] } })}
    >
      {entry[part] ? "Edit" : "Write"}
    </FormButton>
  );
}

export function EditEntryTopics({ entry, choices }: { entry: EditableEntry; choices: Choices }) {
  const { save } = useSave(saveLogEntry);
  const { id, topics } = entry;
  return (
    <FormButton
      look="small"
      label="Topics: edit"
      title="Topics"
      about="Topics from Learn that this entry is about."
      fields={[{ kind: "picks", name: "topics", label: "Topics", value: topics, groups: choices.topics, empty: "There are no topics in Learn yet." }]}
      save={(form) => save({ id, topics: form.getAll("topics").map(String) }, { said: "Saved Topics", undo: { id, topics } })}
    >
      {topics.length ? "Edit" : "Pick"}
    </FormButton>
  );
}
