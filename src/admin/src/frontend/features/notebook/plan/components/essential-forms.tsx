"use client";

// The forms for Essentials. An essential's own form has the plan's answer
// first, then the essential itself folded away, since a change there shows up
// in every plan's list.
import { useRouter } from "next/navigation";
import { deleteEssential, deleteEssentialGroup, renameEssentialGroup, saveEssential } from "@/backend/features/notebook/plans/essentials/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import type { PopUpForm } from "../../../../components/ui/form-button";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { plural } from "../../../../lib/format";
import { ANSWER_OPTIONS, essentialItem, groupItem, LEVEL_OPTIONS, type Answer, type Essential, type Level } from "../essentials";
import { essentialGroupHref, essentialsHref } from "../links";
import type { Place } from "./feature-forms";

type Named = { id: string; name: string };
type Shared = Pick<Essential, "name" | "area" | "why" | "example" | "level">;
/** What the forms need from the page */
export type EssentialChoices = { groups: string[]; dependencies: Named[] };

/** A group typed in wins over the one picked */
const NEW_GROUP = "newGroup";

function sharedFields(facts: Shared, groups: string[]): Field[] {
  return [
    { kind: "text", name: "name", label: "Name", value: facts.name, max: 60, example: "e.g. Rate limiting", half: true },
    { kind: "choice", name: "area", label: "Group", value: facts.area, options: groups.map((name) => ({ id: name, name })), half: true },
    { kind: "text", name: NEW_GROUP, label: "Or a new group", hint: "optional", max: 40, example: "e.g. Privacy" },
    { kind: "text", name: "why", label: "Why it matters", value: facts.why, max: 300, example: "e.g. Stops someone flooding the API" },
    { kind: "text", name: "example", label: "An example of how", value: facts.example, max: 300, example: "e.g. 10 sign-in tries a minute", half: true },
    { kind: "segments", name: "level", label: "When", value: facts.level, options: LEVEL_OPTIONS, half: true },
  ];
}

const readShared = (form: FormData) => ({
  name: textOf(form, "name"),
  area: textOf(form, NEW_GROUP).trim() || textOf(form, "area"),
  why: textOf(form, "why").trim().replace(/\.$/, ""),
  example: textOf(form, "example"),
  level: (textOf(form, "level") || "later") as Level,
});

export function useEssentialForms(plan: Place & { name: string }, { groups, dependencies }: EssentialChoices) {
  const added = useAdded();
  const router = useRouter();
  const { save } = useSave(saveEssential);
  const { say, removeSoon } = useNotice();

  /** group: the one it goes in at first */
  function addForm(group: string | undefined): PopUpForm {
    return {
      title: "Add an essential",
      about: "Something every app should have. It's added to every plan's list.",
      fields: sharedFields({ name: "", area: group ?? groups[0] ?? "", why: null, example: null, level: "launch" }, groups),
      action: "Add",
      save: async (form) => {
        const facts = readShared(form);
        const answer = await send(saveEssential, facts);
        if (!answer.hasError) added(`Added ${facts.name}`, undefined, () => send(deleteEssential, answer.data.id));
        return answer;
      },
    };
  }

  /** onRemove: before the delete waits for Undo */
  function editForm(essential: Essential, onRemove: () => void): PopUpForm {
    const place = { plan: plan.id, id: essential.id };
    const no = essential.answer === "no";
    return {
      title: essential.name,
      about: `${plan.name}'s answer, and the essential itself`,
      fields: [
        { kind: "segments", name: "answer", label: `Answer for ${plan.name}`, value: essential.answer, options: ANSWER_OPTIONS },
        { kind: "words", name: "how", label: no ? "Why it isn't needed" : "How you do it", hint: no ? undefined : "or, if it isn't needed, why", value: essential.how, rows: 2, example: essential.example ?? "How you do it" },
        { kind: "choice", name: "dep", label: "Done with", value: essential.dep, options: dependencies, none: "No dependency", half: true },
        { kind: "words", name: "note", label: "Notes", hint: "optional", value: essential.note, rows: 2, example: "Anything else to know" },
        { kind: "fold", name: "itself", label: "The essential itself", hint: "shared by every plan", about: "A change here shows up in every plan's list.", fields: sharedFields(essential, groups) },
      ],
      save: (form) =>
        save(
          { ...place, ...readShared(form), answer: textOf(form, "answer") as Answer | "", how: textOf(form, "how"), dep: textOf(form, "dep"), note: textOf(form, "note") },
          {
            said: `Saved ${textOf(form, "name")}`,
            undo: { ...place, name: essential.name, area: essential.area, why: essential.why, example: essential.example, level: essential.level, answer: essential.answer ?? "", how: essential.how, dep: essential.dep ?? "", note: essential.note },
          },
        ),
      remove: {
        name: "Remove from the list",
        run: () => {
          onRemove();
          removeSoon({ item: essentialItem(essential.id), text: `Removed ${essential.name} from every plan's list`, remove: () => send(deleteEssential, essential.id) });
        },
      },
    };
  }

  /** Renaming changes its address, so the page moves with it */
  function groupForm(group: { name: string; count: number }): PopUpForm {
    const rename = async (from: string, to: string) => {
      const answer = await send(renameEssentialGroup, { from, to });
      if (!answer.hasError) router.replace(essentialGroupHref(plan.slug, answer.data.id));
      return answer;
    };
    return {
      title: group.name,
      about: `${plural(group.count, "essential")} in it. The groups are shared by every plan.`,
      fields: [{ kind: "text", name: "name", label: "Name", value: group.name, max: 40 }],
      save: async (form) => {
        const to = textOf(form, "name").trim();
        const answer = await rename(group.name, to);
        if (!answer.hasError && to !== group.name) say({ text: `Renamed ${group.name} to ${to}`, undo: () => void rename(to, group.name) });
        return answer;
      },
      remove: {
        name: group.count ? `Remove it and its ${plural(group.count, "essential")}` : "Remove the group",
        run: () => {
          const here = window.location.pathname;
          router.push(essentialsHref(plan.slug));
          removeSoon({ item: groupItem(group.name), text: `Removed the group ${group.name}`, remove: () => send(deleteEssentialGroup, group.name), back: () => router.push(here) });
        },
      },
    };
  }

  return { addForm, editForm, groupForm };
}
