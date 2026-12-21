"use client";

// The pop-ups that add and change a plan's areas and features. Add has two
// tabs, Feature and Area; a feature's form ticks the APIs that build it.
import { useRouter } from "next/navigation";
import { deletePlanArea, deletePlanFeature, savePlanArea, savePlanFeature } from "@/backend/features/notebook/plans/features/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import type { PopUpForm } from "../../../../components/ui/form-button";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { plural } from "../../../../lib/format";
import { itemOf, WHO_OPTIONS, type Area, type Feature, type FeatureApiGroup, type Who } from "../features";
import { areaHref, featuresHref } from "../links";
import { PLAN_STATUS } from "../plan";
import { ApiChip } from "./api-chip";

/** Where a plan is: its id to save, its slug to link */
export type Place = { id: string; slug: string };
type Named = { id: string; name: string };

const STATUSES = Object.entries(PLAN_STATUS).map(([id, { name }]) => ({ id, name }));
const ADD = { title: "Add", about: "A feature someone can use, or an area to group features in." };

const areaFields = (name: string, plan: string): Field[] => [{ kind: "text", name: "name", label: "Area name", hint: `a screen or part of ${plan}`, value: name, max: 40, example: "e.g. Settings" }];

type Facts = Pick<Feature, "name" | "areaId" | "who" | "live" | "note" | "apis">;
const read = (form: FormData): Facts => ({
  name: textOf(form, "name"),
  areaId: textOf(form, "areaId"),
  who: textOf(form, "who") as Who,
  live: textOf(form, "status") === "live",
  note: textOf(form, "note"),
  apis: form.getAll("apis").map(String),
});

/** Every API in one list, in APIs' order, each a line to tick: its method's pill, then its path */
const apiPicks = (groups: FeatureApiGroup[]) => {
  const all = groups.flatMap(({ apis }) => apis);
  return all.length ? [{ name: "", options: all.map(({ id, method, path }) => ({ id, name: <ApiChip method={method} path={path} /> })) }] : [];
};

export function useFeatureForms(plan: Place & { name: string }, areas: Named[], apis: FeatureApiGroup[]) {
  const added = useAdded();
  const router = useRouter();
  const { save: saveFeature } = useSave(savePlanFeature);
  const { save: saveArea } = useSave(savePlanArea);
  const { removeSoon } = useNotice();

  const featureFields = ({ name, areaId, who, live, note, apis: built }: Facts): Field[] => [
    { kind: "text", name: "name", label: "What someone can do", hint: "one line, starting with a verb", value: name, max: 120, example: "e.g. Add a to-do" },
    { kind: "choice", name: "areaId", label: "Area", hint: "the screen or part it belongs to", value: areaId, options: areas, half: true },
    { kind: "choice", name: "who", label: "Who can do it", value: who, options: WHO_OPTIONS, half: true },
    { kind: "segments", name: "status", label: "Status", value: live ? "live" : "planned", options: STATUSES },
    { kind: "picks", name: "apis", label: "Built by", hint: "the APIs that make it work", value: built, groups: apiPicks(apis), empty: "This plan has no APIs yet. Add them in APIs, then link them here.", list: true },
    { kind: "words", name: "note", label: "Note", hint: "optional", value: note, rows: 2, example: "Anything worth knowing, e.g. who it's not for" },
  ];

  /** onArea: on an area's page, the new area's page opens; elsewhere it stays */
  function addArea(onArea: boolean): Omit<PopUpForm, "tabs"> {
    return {
      ...ADD,
      fields: areaFields("", plan.name),
      after: areas.length ? `Areas now: ${areas.map(({ name }) => name).join(", ")}.` : "No areas yet.",
      action: "Add area",
      save: async (form) => {
        const name = textOf(form, "name");
        const answer = await send(savePlanArea, { plan: plan.id, name });
        if (!answer.hasError) added(`Added the ${name} area`, onArea ? areaHref(plan.slug, answer.data.id) : undefined, () => send(deletePlanArea, { plan: plan.id, id: answer.data.id }));
        return answer;
      },
    };
  }

  /** here: the area whose page it's on. It's picked when it opens, else the last area. */
  function addForm(here?: string): PopUpForm {
    if (!areas.length) return addArea(false);
    const feature: Omit<PopUpForm, "tabs"> = {
      ...ADD,
      fields: featureFields({ name: "", areaId: here ?? areas[areas.length - 1].id, who: "you", live: false, note: null, apis: [] }),
      action: "Add feature",
      save: async (form) => {
        const facts = read(form);
        const answer = await send(savePlanFeature, { plan: plan.id, ...facts });
        if (!answer.hasError) added(`Added ${facts.name}`, undefined, () => send(deletePlanFeature, { plan: plan.id, id: answer.data.id }));
        return answer;
      },
    };
    return { ...feature, tabs: [{ name: "Feature", form: feature }, { name: "Area", form: addArea(Boolean(here)) }] };
  }

  /** onRemove: before the delete waits for Undo */
  function editForm(feature: Feature, onRemove: () => void): PopUpForm {
    const place = { plan: plan.id, id: feature.id };
    const { name, areaId, who, live, note, apis: built } = feature;
    return {
      kicker: "Editing",
      title: name,
      about: areas.find(({ id }) => id === areaId)?.name,
      fields: featureFields(feature),
      save: (form) => saveFeature({ ...place, ...read(form) }, { said: `Saved ${textOf(form, "name")}`, undo: { ...place, name, areaId, who, live, note, apis: built } }),
      remove: {
        name: "Delete feature",
        run: () => {
          onRemove();
          removeSoon({ item: itemOf(plan.id, feature.id), text: `Deleted ${name}`, remove: () => send(deletePlanFeature, place) });
        },
      },
    };
  }

  /** Renaming an area, or deleting an empty one */
  function areaForm(area: Area): PopUpForm {
    const { id, name, items } = area;
    const place = { plan: plan.id, id };
    return {
      title: "Edit the area",
      about: items.length ? `${plural(items.length, "feature")} in it. To delete it, move or delete them first.` : "It's empty, so you can delete it.",
      fields: areaFields(name, plan.name),
      save: (form) => saveArea({ ...place, name: textOf(form, "name") }, { said: "Saved the area", undo: { ...place, name } }),
      remove: items.length
        ? undefined
        : {
            name: "Delete area",
            run: () => {
              router.push(featuresHref(plan.slug));
              removeSoon({ item: itemOf(plan.id, id), text: `Deleted ${name}`, remove: () => send(deletePlanArea, place), back: () => router.push(areaHref(plan.slug, id)) });
            },
          },
    };
  }

  return { addForm, editForm, areaForm };
}
