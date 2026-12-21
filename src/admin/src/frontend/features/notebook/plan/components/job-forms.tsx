"use client";

// The pop-ups that add and change a plan's jobs
import { deletePlanJob, savePlanJob } from "@/backend/features/notebook/plans/jobs/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { itemOf } from "../features";
import { TRIGGER_OPTIONS, TRIGGERS, type Job, type Trigger } from "../jobs";
import { triggerHref } from "../links";
import { PLAN_STATUS } from "../plan";
import { tableNamesOf } from "../tables";
import type { Place } from "./feature-forms";

const STATUSES = Object.entries(PLAN_STATUS).map(([id, { name }]) => ({ id, name }));

type Facts = Omit<Job, "id" | "toFinish">;

const fields = (facts: Facts): Field[] => [
  { kind: "text", name: "name", label: "Name", value: facts.name, max: 80, example: "e.g. Clear expired sessions" },
  { kind: "choice", name: "trigger", label: "Runs", value: facts.trigger, options: TRIGGER_OPTIONS, half: true },
  { kind: "text", name: "when", label: "When", value: facts.when, max: 160, example: TRIGGERS[facts.trigger].example, half: true },
  { kind: "words", name: "does", label: "What it does", value: facts.does, rows: 3, example: "e.g. Deletes sessions that have expired, so the table doesn't grow forever" },
  { kind: "text", name: "reads", label: "Reads", hint: "tables, with commas", value: facts.reads.join(", "), max: 1000, example: "e.g. session", half: true },
  { kind: "text", name: "writes", label: "Writes", hint: "tables, with commas", value: facts.writes.join(", "), max: 1000, example: "e.g. session, verification", half: true },
  { kind: "words", name: "ifFails", label: "If it fails", hint: "what happens, and who finds out", value: facts.ifFails, rows: 2, example: "e.g. Runs again the next night; healthchecks.io emails you" },
  { kind: "words", name: "note", label: "Notes", hint: "optional: where its code is, what starts it", value: facts.note, rows: 2, example: "e.g. Its code is in src/admin/src/backend/jobs" },
  { kind: "choice", name: "status", label: "Status", hint: "Live once the live site runs it", value: facts.live ? "live" : "planned", options: STATUSES, half: true },
];

const read = (form: FormData) => ({
  name: textOf(form, "name"),
  trigger: textOf(form, "trigger") as Trigger,
  when: textOf(form, "when"),
  does: textOf(form, "does"),
  reads: tableNamesOf(textOf(form, "reads")),
  writes: tableNamesOf(textOf(form, "writes")),
  ifFails: textOf(form, "ifFails"),
  note: textOf(form, "note"),
  live: textOf(form, "status") === "live",
});

const NEW_JOB: Omit<Facts, "trigger"> = { name: "", when: null, does: null, reads: [], writes: [], ifFails: null, note: null, live: false };

export function AddJob({ plan, trigger, first }: { plan: Place; trigger: Trigger; first: boolean }) {
  const added = useAdded();

  async function add(form: FormData) {
    const facts = read(form);
    const answer = await send(savePlanJob, { plan: plan.id, ...facts });
    if (answer.hasError) return answer;
    added(`Added ${facts.name}`, triggerHref(plan.slug, facts.trigger), () => send(deletePlanJob, { plan: plan.id, id: answer.data.id }));
    return answer;
  }

  return (
    <FormButton look={first ? "main" : "plain"} title="Add a job" about="Work it does by itself, when nobody is clicking." fields={fields({ ...NEW_JOB, trigger })} action="Add job" save={add}>
      <Icon name="plus" /> Add job
    </FormButton>
  );
}

export function EditJob({ plan, job }: { plan: Place; job: Job }) {
  const { save } = useSave(savePlanJob);
  const { removeSoon } = useNotice();
  const place = { plan: plan.id, id: job.id };
  return (
    <FormButton
      look="small"
      label={`Edit ${job.name}`}
      title="Edit the job"
      fields={fields(job)}
      save={(form) => save({ ...place, ...read(form) }, { said: `Saved ${textOf(form, "name")}`, undo: { ...job, ...place } })}
      remove={{ name: "Delete job", run: () => removeSoon({ item: itemOf(plan.id, job.id), text: `Deleted ${job.name}`, remove: () => send(deletePlanJob, place) }) }}
    >
      Edit
    </FormButton>
  );
}
