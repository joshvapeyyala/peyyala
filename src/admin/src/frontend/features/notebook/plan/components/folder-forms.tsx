"use client";

// The forms that add and change a plan's folders and files. They open from the
// Folders page: Add, the tree's own buttons, and Edit in a folder's details.
// A folder says how the files inside are named; a file doesn't.
import { deletePlanFolder, savePlanFolder } from "@/backend/features/notebook/plans/folders/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import type { PopUpForm } from "../../../../components/ui/form-button";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { itemOf } from "../features";
import { HOLDS, HOLDS_IDS, KIND_OPTIONS, type Folder, type Holds, type HoldsCounts } from "../folders";
import type { Place } from "./feature-forms";

type Named = { id: string; name: string };
type Facts = Pick<Folder, "name" | "parent" | "folder" | "for" | "holds" | "naming" | "example" | "note">;
/** What the forms need from the page */
export type FolderChoices = { places: Named[]; holds: HoldsCounts };

const holdsOptions = (counts: HoldsCounts) => HOLDS_IDS.map((id) => ({ id, name: id in counts ? `${HOLDS[id].name} (${counts[id as keyof HoldsCounts]})` : HOLDS[id].name }));

/** adding: the kind can be picked only then */
function fields(facts: Facts, { places, holds }: FolderChoices, adding: boolean): Field[] {
  const kind: Field[] = adding ? [{ kind: "choice", name: "kind", label: "Kind", hint: "naming is for folders", value: facts.folder ? "folder" : "file", options: KIND_OPTIONS, half: true }] : [];
  const naming: Field[] = facts.folder
    ? [
        { kind: "text", name: "naming", label: "Naming", hint: "for the files inside", value: facts.naming, max: 120, example: "e.g. kebab-case.ts, one per table", half: true },
        { kind: "text", name: "example", label: "Example", value: facts.example, max: 120, example: "e.g. users.ts", half: true },
      ]
    : [];
  return [
    ...kind,
    { kind: "text", name: "name", label: "Name", hint: "without a /", value: facts.name, max: 120, example: facts.folder ? "e.g. components" : "e.g. schema.ts or .env.example", half: true },
    { kind: "choice", name: "parent", label: "In", value: facts.parent, options: places, none: "The top", half: !adding },
    { kind: "words", name: "for", label: "What it's for", hint: "a sentence", value: facts.for, rows: 2, example: facts.folder ? "e.g. One file per table, and the database client" : "e.g. Every table, written once" },
    { kind: "choice", name: "holds", label: "Holds", hint: "links it to the plan", value: facts.holds, options: holdsOptions(holds), none: "Nothing linked" },
    ...naming,
    { kind: "words", name: "note", label: "Notes", hint: "optional", value: facts.note, rows: 2, example: "e.g. Never edited by hand" },
  ];
}

function read(form: FormData) {
  return {
    name: textOf(form, "name"),
    parent: textOf(form, "parent"),
    for: textOf(form, "for"),
    holds: textOf(form, "holds") as Holds | "",
    naming: form.has("naming") ? textOf(form, "naming") : undefined,
    example: form.has("example") ? textOf(form, "example") : undefined,
    note: textOf(form, "note"),
  };
}

const NEW: Facts = { name: "", parent: null, folder: true, for: null, holds: null, naming: null, example: null, note: null };

/** onAdded: the new one's id and the folder it went in, so the tree can open it */
export function useFolderForms(plan: Place, choices: FolderChoices, onAdded: (id: string, parent: string | null) => void) {
  const added = useAdded();
  const { save } = useSave(savePlanFolder);
  const { removeSoon } = useNotice();

  /** under: the folder it goes in, if not the top */
  function addForm(under: Folder | null, folder = true): PopUpForm {
    return {
      title: under ? `Add inside ${under.path}` : "Add a folder or file",
      about: "Where it goes in the code, and what it's for. List a file only when it matters on its own.",
      fields: fields({ ...NEW, folder, parent: under?.id ?? null }, choices, true),
      action: "Add",
      save: async (form) => {
        const facts = { ...read(form), folder: textOf(form, "kind") !== "file" };
        const answer = await send(savePlanFolder, { plan: plan.id, ...facts });
        if (answer.hasError) return answer;
        onAdded(answer.data.id, facts.parent || null);
        added(`Added ${facts.name}${facts.folder ? "/" : ""}`, undefined, () => send(deletePlanFolder, { plan: plan.id, id: answer.data.id }));
        return answer;
      },
    };
  }

  /** onRemove: before the delete waits for Undo */
  function editForm(folder: Folder, onRemove: () => void): PopUpForm {
    const place = { plan: plan.id, id: folder.id };
    // It can't go inside itself
    const places = choices.places.filter(({ name }) => !name.startsWith(folder.path));
    return {
      title: `${folder.name}${folder.folder ? "/" : ""}`,
      about: folder.path,
      fields: fields(folder, { ...choices, places }, false),
      save: (form) => save({ ...place, ...read(form) }, { said: `Saved ${textOf(form, "name")}`, undo: { ...place, name: folder.name, parent: folder.parent ?? "", for: folder.for, holds: folder.holds ?? "", naming: folder.naming, example: folder.example, note: folder.note } }),
      remove: {
        name: folder.folder ? (folder.count ? `Delete it and the ${folder.count} things in it` : "Delete folder") : "Delete file",
        run: () => {
          onRemove();
          removeSoon({ item: itemOf(plan.id, folder.id), text: `Deleted ${folder.path}`, remove: () => send(deletePlanFolder, place) });
        },
      },
    };
  }

  return { addForm, editForm };
}
