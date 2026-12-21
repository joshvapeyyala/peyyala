"use client";

// The pop-ups that add and change a plan's dependencies
import { deletePlanDependency, savePlanDependency } from "@/backend/features/notebook/plans/dependencies/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { DEPENDENCY_KIND_OPTIONS, DEPENDENCY_KINDS, isSized, RUN_OPTIONS, type Dependency, type DependencyKind, type Runs } from "../dependencies";
import { itemOf } from "../features";
import { dependencyKindHref } from "../links";
import { PLAN_STATUS } from "../plan";
import type { Place } from "./feature-forms";

const STATUSES = Object.entries(PLAN_STATUS).map(([id, { name }]) => ({ id, name }));

type Facts = Omit<Dependency, "id" | "apis" | "toFinish" | "usedBy" | "settings">;
const NOTHING: Omit<Facts, "kind"> = { name: "", does: null, live: false, version: null, cost: null, url: null, ifDown: null, note: null, runs: null, kb: null, diskMb: null };

/** A library or a tool says where it runs and how big it is; anything else says what it costs */
function fields(facts: Facts): Field[] {
  const { kind, name, does, live, version, cost, url, ifDown, note, runs, kb, diskMb } = facts;
  const sized: Field[] = isSized(kind)
    ? [
        { kind: "choice", name: "runs", label: "Runs in", value: runs, options: RUN_OPTIONS, none: "Not said", half: true },
        { kind: "text", name: "kb", label: "KB in the browser", hint: "if it runs there", value: kb?.toString(), max: 10, example: "e.g. 13", half: true },
        { kind: "text", name: "diskMb", label: "Size on disk", hint: "MB", value: diskMb?.toString(), max: 10, example: "e.g. 4.8", half: true },
      ]
    : [{ kind: "text", name: "cost", label: "Cost", value: cost, max: 80, example: "e.g. Free, or about ₹29 a month", half: true }];
  return [
    { kind: "text", name: "name", label: "Name", value: name, max: 60, example: "e.g. Amazon SES", half: true },
    { kind: "choice", name: "kind", label: "Kind", hint: "save to see its own boxes", value: kind, options: DEPENDENCY_KIND_OPTIONS, half: true },
    { kind: "words", name: "does", label: "What it's for", hint: "a sentence", value: does, rows: 2, example: "e.g. Sends the sign-in emails" },
    { kind: "choice", name: "status", label: "Status", hint: "Live once the live site uses it", value: live ? "live" : "planned", options: STATUSES, half: true },
    { kind: "text", name: "version", label: "Version or plan", value: version, max: 60, example: "e.g. ^1.2, or Free tier", half: true },
    ...sized,
    { kind: "text", name: "url", label: "Website or docs", value: url, max: 200, example: "e.g. better-auth.com" },
    { kind: "words", name: "ifDown", label: "If it goes down", hint: "what breaks, and what you'd do", value: ifDown, rows: 2, example: "e.g. Nobody can sign in. A session you already have keeps working" },
    { kind: "words", name: "note", label: "Notes", hint: "optional", value: note, rows: 2, example: "e.g. why this one and not another" },
  ];
}

/** Only the boxes the form had: the others keep what they hold */
function read(form: FormData) {
  const has = (name: string) => form.has(name);
  const box = (name: string) => (has(name) ? textOf(form, name) : undefined);
  return {
    name: textOf(form, "name"),
    kind: textOf(form, "kind") as DependencyKind,
    does: textOf(form, "does"),
    live: textOf(form, "status") === "live",
    version: textOf(form, "version"),
    cost: box("cost"),
    url: textOf(form, "url"),
    ifDown: textOf(form, "ifDown"),
    note: textOf(form, "note"),
    runs: box("runs") as Runs | "" | undefined,
    kb: box("kb"),
    diskMb: box("diskMb"),
  };
}

export function AddDependency({ plan, kind, first }: { plan: Place; /** Picked when it opens */ kind: DependencyKind; first: boolean }) {
  const added = useAdded();

  async function add(form: FormData) {
    const facts = read(form);
    const answer = await send(savePlanDependency, { plan: plan.id, ...facts });
    if (answer.hasError) return answer;
    added(`Added ${facts.name}`, facts.kind === kind ? undefined : dependencyKindHref(plan.slug, facts.kind), () => send(deletePlanDependency, { plan: plan.id, id: answer.data.id }));
    return answer;
  }

  return (
    <FormButton look={first ? "main" : "plain"} title="Add a dependency" about="Something it relies on that someone else makes or runs." fields={fields({ ...NOTHING, kind, runs: kind === "tools" ? "build" : null })} action="Add dependency" save={add}>
      <Icon name="plus" /> Add dependency
    </FormButton>
  );
}

/** A number as the form had it, so Undo puts the same back */
const typed = (number: number | null) => number?.toString() ?? "";

export function EditDependency({ plan, dependency }: { plan: Place; dependency: Dependency }) {
  const { save } = useSave(savePlanDependency);
  const { removeSoon } = useNotice();
  const { id, name, usedBy, settings, kind, does, live, version, cost, url, ifDown, note, runs, kb, diskMb } = dependency;
  const place = { plan: plan.id, id };
  const undo = { kind, name, does, live, version, cost, url, ifDown, note, runs: runs ?? ("" as const), kb: typed(kb), diskMb: typed(diskMb) };
  return (
    <FormButton
      look="small"
      label={`Edit: ${name}`}
      title={name}
      about={`${DEPENDENCY_KINDS[kind].short}. ${usedBy.length ? `In the design: ${usedBy.join(", ")}.` : "No part of the design is built with it."}${settings.length ? ` Settings: ${settings.join(", ")}.` : ""}`}
      fields={fields(dependency)}
      save={(form) => save({ ...place, ...read(form) }, { said: `Saved ${textOf(form, "name")}`, undo: { ...place, ...undo } })}
      remove={{
        name: "Delete dependency",
        run: () => removeSoon({ item: itemOf(plan.id, id), text: `Deleted ${name}`, remove: () => send(deletePlanDependency, place) }),
      }}
    >
      Edit
    </FormButton>
  );
}
