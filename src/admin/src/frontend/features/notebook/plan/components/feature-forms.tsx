"use client";

// The pop-ups that add and change a plan's areas and features
import { useRouter } from "next/navigation";
import { deletePlanArea, deletePlanFeature, savePlanArea, savePlanFeature } from "@/backend/features/notebook/plans/features/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { plural } from "../../../../lib/format";
import { itemOf, WHO_OPTIONS, type Area, type Feature, type Who } from "../features";
import { areaHref, featuresHref } from "../links";
import { PLAN_STATUS } from "../plan";

/** Where a plan is: its id to save, its slug to link */
export type Place = { id: string; slug: string };
type Named = { id: string; name: string };

const STATUSES = Object.entries(PLAN_STATUS).map(([id, { name }]) => ({ id, name }));

const areaFields = (name: string): Field[] => [{ kind: "text", name: "name", label: "Name", hint: "a screen or part of it", value: name, max: 60, example: "e.g. Settings" }];

export function AddArea({ plan, first }: { plan: Place; /** There are none yet */ first: boolean }) {
  const added = useAdded();

  async function add(form: FormData) {
    const name = textOf(form, "name");
    const answer = await send(savePlanArea, { plan: plan.id, name });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added(`Added ${name}`, areaHref(plan.slug, id), () => send(deletePlanArea, { plan: plan.id, id }));
    return answer;
  }

  return (
    <FormButton look={first ? "main" : "plain"} title="Add an area" about="A screen or part of what it builds. Its features are sorted into areas." fields={areaFields("")} action="Add area" save={add}>
      <Icon name="plus" /> Add area
    </FormButton>
  );
}

export function EditArea({ plan, area }: { plan: Place; area: Area }) {
  const { save } = useSave(savePlanArea);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, name, items } = area;
  const place = { plan: plan.id, id };

  function remove() {
    router.push(featuresHref(plan.slug));
    removeSoon({ item: itemOf(plan.id, id), text: `Deleted ${name}`, remove: () => send(deletePlanArea, place), back: () => router.push(areaHref(plan.slug, id)) });
  }

  return (
    <FormButton
      title="Edit the area"
      about={items.length ? `${plural(items.length, "feature")} in it. To delete it, move or delete them first.` : "It's empty, so you can delete it."}
      fields={areaFields(name)}
      save={(form) => save({ ...place, name: textOf(form, "name") }, { said: "Saved the area", undo: { ...place, name } })}
      remove={items.length ? undefined : { name: "Delete area", run: remove }}
    >
      <Icon name="edit" /> Edit area
    </FormButton>
  );
}

type Facts = Pick<Feature, "name" | "areaId" | "who" | "live" | "note">;
const featureFields = ({ name, areaId, who, live, note }: Facts, areas: Named[]): Field[] => [
  { kind: "text", name: "name", label: "What someone can do", hint: "one line, starting with a verb", value: name, max: 200, example: "e.g. Add a to-do" },
  { kind: "choice", name: "areaId", label: "Area", value: areaId, options: areas, half: true },
  { kind: "choice", name: "who", label: "Who can do it", value: who, options: WHO_OPTIONS, half: true },
  { kind: "choice", name: "status", label: "Status", value: live ? "live" : "planned", options: STATUSES, half: true },
  { kind: "words", name: "note", label: "Note", hint: "optional", value: note, rows: 2, example: "Anything worth knowing, e.g. who it's not for" },
];
const read = (form: FormData): Facts => ({ name: textOf(form, "name"), areaId: textOf(form, "areaId"), who: textOf(form, "who") as Who, live: textOf(form, "status") === "live", note: textOf(form, "note") });

export function AddFeature({ plan, areas, areaId }: { plan: Place; areas: Named[]; /** The one picked when it opens */ areaId: string }) {
  const added = useAdded();

  async function add(form: FormData) {
    const facts = read(form);
    const answer = await send(savePlanFeature, { plan: plan.id, ...facts });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added("Added the feature", facts.areaId === areaId ? undefined : areaHref(plan.slug, facts.areaId), () => send(deletePlanFeature, { plan: plan.id, id }));
    return answer;
  }

  return (
    <FormButton look="main" title="Add a feature" about="One thing someone can do with it." fields={featureFields({ name: "", areaId, who: "you", live: false, note: null }, areas)} action="Add feature" save={add}>
      <Icon name="plus" /> Add feature
    </FormButton>
  );
}

export function EditFeature({ plan, feature, areas }: { plan: Place; feature: Feature; areas: Named[] }) {
  const { save } = useSave(savePlanFeature);
  const { removeSoon } = useNotice();
  const { id, name, areaId, who, live, note } = feature;
  const place = { plan: plan.id, id };
  return (
    <FormButton
      look="small"
      label={`Edit: ${name}`}
      title="Edit the feature"
      fields={featureFields(feature, areas)}
      save={(form) => save({ ...place, ...read(form) }, { said: "Saved the feature", undo: { ...place, name, areaId, who, live, note } })}
      remove={{ name: "Delete feature", run: () => removeSoon({ item: itemOf(plan.id, id), text: "Deleted the feature", remove: () => send(deletePlanFeature, place) }) }}
    >
      Edit
    </FormButton>
  );
}
