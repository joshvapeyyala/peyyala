"use client";

// The pop-ups that add and change a plan's settings. A secret's value is never
// asked for: only where it comes from.
import { deletePlanSetting, savePlanSetting } from "@/backend/features/notebook/plans/settings/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { itemOf } from "../features";
import { settingsHref } from "../links";
import { SECRET_OPTIONS, SET_LIVE_OPTIONS, type Setting } from "../settings";
import type { Place } from "./feature-forms";

type Named = { id: string; name: string };
type Facts = Omit<Setting, "id" | "toFinish">;

/** A secret has no box for its live value */
function fields(facts: Facts, dependencies: Named[]): Field[] {
  const value: Field[] = facts.secret ? [] : [{ kind: "text", name: "liveValue", label: "Live value", hint: "optional", value: facts.liveValue, max: 300, example: "e.g. https://admin.peyyala.com", half: true }];
  return [
    { kind: "text", name: "name", label: "Name", hint: "the way the code reads it", value: facts.name, max: 80, example: "e.g. DATABASE_URL", half: true },
    { kind: "text", name: "group", label: "Group", value: facts.group, max: 40, example: "e.g. Sign-in", half: true },
    { kind: "words", name: "does", label: "What it's for", value: facts.does, rows: 2, example: "e.g. Signs the session cookies" },
    { kind: "choice", name: "secret", label: "Secret?", hint: "save to see its boxes", value: facts.secret ? "yes" : "no", options: SECRET_OPTIONS, half: true },
    { kind: "choice", name: "setLive", label: "Set on the live server?", value: facts.setLive ? "yes" : "no", options: SET_LIVE_OPTIONS, half: true },
    { kind: "text", name: "local", label: "On your computer", hint: "in .env.local", value: facts.local, max: 300, example: "e.g. http://localhost:3100", half: true },
    ...value,
    { kind: "words", name: "how", label: "Where its value comes from", value: facts.how, rows: 2, example: "e.g. Google Cloud Console › APIs & Services › Credentials" },
    { kind: "choice", name: "dep", label: "For", hint: "a dependency", value: facts.dep, options: dependencies, none: "Nothing in particular", half: true },
    { kind: "words", name: "note", label: "Notes", hint: "optional", value: facts.note, rows: 2, example: "e.g. Changing it signs you out everywhere" },
  ];
}

function read(form: FormData) {
  return {
    name: textOf(form, "name"),
    group: textOf(form, "group"),
    does: textOf(form, "does"),
    secret: textOf(form, "secret") === "yes",
    setLive: textOf(form, "setLive") === "yes",
    local: textOf(form, "local"),
    liveValue: form.has("liveValue") ? textOf(form, "liveValue") : undefined,
    how: textOf(form, "how"),
    dep: textOf(form, "dep"),
    note: textOf(form, "note"),
  };
}

const NEW_SETTING: Omit<Facts, "group"> = { name: "", does: null, secret: false, setLive: false, local: null, liveValue: null, how: null, dep: null, note: null };

export function AddSetting({ plan, dependencies, group, first }: { plan: Place; dependencies: Named[]; /** Filled in when it opens */ group: string | null; first: boolean }) {
  const added = useAdded();

  async function add(form: FormData) {
    const facts = read(form);
    const answer = await send(savePlanSetting, { plan: plan.id, ...facts });
    if (answer.hasError) return answer;
    added(`Added ${facts.name}`, settingsHref(plan.slug), () => send(deletePlanSetting, { plan: plan.id, id: answer.data.id }));
    return answer;
  }

  return (
    <FormButton look={first ? "main" : "plain"} title="Add a setting" about="A value it's told when it starts. For a secret, say only where its value comes from." fields={fields({ ...NEW_SETTING, group }, dependencies)} action="Add setting" save={add}>
      <Icon name="plus" /> Add setting
    </FormButton>
  );
}

export function EditSetting({ plan, setting, dependencies, checks }: { plan: Place; setting: Setting; dependencies: Named[]; /** Webhooks checked with it */ checks: string[] }) {
  const { save } = useSave(savePlanSetting);
  const { removeSoon } = useNotice();
  const place = { plan: plan.id, id: setting.id };
  const about = checks.length ? `Webhooks checked with it: ${checks.join(", ")}.` : setting.secret ? "No webhook is checked with it." : "A value it's told when it starts.";
  return (
    <FormButton
      look="small"
      label={`Edit ${setting.name}`}
      title={setting.name}
      about={about}
      fields={fields(setting, dependencies)}
      save={(form) => save({ ...place, ...read(form) }, { said: `Saved ${textOf(form, "name")}`, undo: { ...setting, ...place, dep: setting.dep ?? "" } })}
      remove={{ name: "Delete setting", run: () => removeSoon({ item: itemOf(plan.id, setting.id), text: `Deleted ${setting.name}`, remove: () => send(deletePlanSetting, place) }) }}
    >
      Edit
    </FormButton>
  );
}
