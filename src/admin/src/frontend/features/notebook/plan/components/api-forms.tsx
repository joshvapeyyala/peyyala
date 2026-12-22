"use client";

// The pop-ups that add and change a plan's APIs and their groups
import { useRouter } from "next/navigation";
import { deletePlanApi, deletePlanApiGroup, savePlanApi, savePlanApiGroup } from "@/backend/features/notebook/plans/apis/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton, type Form } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded, type Added } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { plural } from "../../../../lib/format";
import { isWebhook, METHOD_OPTIONS, WHO_OPTIONS, type Api, type Method, type Who } from "../apis";
import { itemOf } from "../features";
import { apiGroupHref, apiHref, apisHref } from "../links";
import { PLAN_STATUS } from "../plan";
import { tableNamesOf } from "../tables";
import type { Place } from "./feature-forms";

type Named = { id: string; name: string };
const STATUSES = Object.entries(PLAN_STATUS).map(([id, { name }]) => ({ id, name }));

// ── Groups ──

type GroupFacts = { name: string; about: string | null };
const groupFields = ({ name, about }: GroupFacts): Field[] => [
  { kind: "text", name: "name", label: "Name", value: name, max: 60, example: "e.g. Inbox" },
  { kind: "words", name: "about", label: "About them", hint: "where they're written, and what they share", value: about, rows: 3, example: "e.g. Server actions in src/admin/src/backend/features/inbox/actions.ts" },
];
const readGroup = (form: FormData) => ({ name: textOf(form, "name"), about: textOf(form, "about") });

function addGroupForm(plan: Place, added: Added): Form {
  async function add(form: FormData) {
    const facts = readGroup(form);
    const answer = await send(savePlanApiGroup, { plan: plan.id, ...facts });
    if (answer.hasError) return answer;
    added(`Added ${facts.name}`, apiGroupHref(plan.slug, answer.data.id), () => send(deletePlanApiGroup, { plan: plan.id, id: answer.data.id }));
    return answer;
  }

  return { title: "Add a group", about: "APIs for one part of the app, like Inbox or Settings.", fields: groupFields({ name: "", about: null }), action: "Add group", save: add };
}

export function EditApiGroup({ plan, group, apis }: { plan: Place; group: Named & { about: string | null }; apis: number }) {
  const { save } = useSave(savePlanApiGroup);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, name, about } = group;
  const place = { plan: plan.id, id };

  function remove() {
    router.push(apisHref(plan.slug));
    removeSoon({ item: itemOf(plan.id, id), text: `Deleted ${name}`, remove: () => send(deletePlanApiGroup, place), back: () => router.push(apiGroupHref(plan.slug, id)) });
  }

  return (
    <FormButton
      title="Edit the group"
      about={apis ? `${plural(apis, "API")} in it. To delete it, move or delete them first.` : "It's empty, so you can delete it."}
      fields={groupFields(group)}
      save={(form) => save({ ...place, ...readGroup(form) }, { said: "Saved the group", undo: { ...place, name, about } })}
      remove={apis ? undefined : { name: "Delete group", run: remove }}
    >
      <Icon name="edit" /> Edit group
    </FormButton>
  );
}

// ── APIs ──

type Facts = Omit<Api, "id" | "toFinish">;
/** What the pop-up can pick from */
export type ApiChoices = { groups: Named[]; services: Named[]; /** The plan's secret settings */ secrets: Named[] };

/** A webhook also says who sends it, what makes it call, and what happens when it fails */
function fields(facts: Facts, { groups, services, secrets }: ApiChoices): Field[] {
  const webhook: Field[] = isWebhook(facts)
    ? [
        { kind: "choice", name: "sentBy", label: "Sent by", hint: "a service in Dependencies", value: facts.sentBy, options: services, none: "Not said", half: true },
        { kind: "choice", name: "checkedWith", label: "Checked with", hint: "the secret that proves it's them", value: facts.checkedWith, options: secrets, none: "Not checked", half: true },
        { kind: "text", name: "event", label: "When it calls", value: facts.event, max: 200, example: "e.g. New mail to hello@peyyala.com", half: true },
        { kind: "words", name: "ifFails", label: "If it fails", hint: "what happens, and how it's tried again", value: facts.ifFails, rows: 2, example: "e.g. Answer 200 anyway and log it; it retries on errors" },
      ]
    : [];
  return [
    { kind: "choice", name: "method", label: "Method", value: facts.method, options: METHOD_OPTIONS, half: true },
    { kind: "text", name: "path", label: "Path", hint: "or a server action's function", value: facts.path, max: 160, example: "e.g. /api/todos, or saveTodo()", half: true },
    { kind: "choice", name: "who", label: "Who can call it", hint: "save to see a webhook's boxes", value: facts.who, options: WHO_OPTIONS, half: true },
    { kind: "choice", name: "groupId", label: "Group", value: facts.groupId, options: groups, none: "No group", half: true },
    { kind: "words", name: "does", label: "What it does", value: facts.does, rows: 3, example: "e.g. Saves a to-do. A new one goes at the top" },
    { kind: "text", name: "reads", label: "Reads", hint: "tables, with commas", value: facts.reads.join(", "), max: 600, example: "e.g. session, user", half: true },
    { kind: "text", name: "writes", label: "Writes", hint: "tables, with commas", value: facts.writes.join(", "), max: 600, example: "e.g. todos", half: true },
    ...webhook,
    { kind: "words", name: "request", label: "Request", hint: "what it's sent", value: facts.request, rows: 5, example: '{\n  "title": "Renew the domain"\n}' },
    { kind: "words", name: "response", label: "Response", hint: "what it answers", value: facts.response, rows: 5, example: '{\n  "hasError": false,\n  …\n}' },
    { kind: "words", name: "errors", label: "Errors", hint: "one a line, code first", value: facts.errors, rows: 3, example: "e.g. 401  Please sign in" },
    { kind: "choice", name: "status", label: "Status", hint: "Live once the live site has it", value: facts.live ? "live" : "planned", options: STATUSES, half: true },
  ];
}

/** Only the boxes the form had: the others keep what they hold */
function read(form: FormData) {
  const box = (name: string) => (form.has(name) ? textOf(form, name) : undefined);
  return {
    method: textOf(form, "method") as Method,
    path: textOf(form, "path"),
    who: textOf(form, "who") as Who,
    groupId: textOf(form, "groupId"),
    does: textOf(form, "does"),
    reads: tableNamesOf(textOf(form, "reads")),
    writes: tableNamesOf(textOf(form, "writes")),
    request: textOf(form, "request"),
    response: textOf(form, "response"),
    errors: textOf(form, "errors"),
    live: textOf(form, "status") === "live",
    sentBy: box("sentBy"),
    checkedWith: box("checkedWith"),
    event: box("event"),
    ifFails: box("ifFails"),
  };
}

const NEW_API: Facts = { groupId: null, method: "ACTION", path: "", who: "admin", does: null, reads: [], writes: [], request: null, response: null, errors: null, live: false, sentBy: null, checkedWith: null, event: null, ifFails: null };

/** groupId: the one picked when it opens. A new API isn't a webhook yet, so it only asks for its group. */
function addApiForm(plan: Place, groups: Named[], groupId: string | null, added: Added): Form {
  async function add(form: FormData) {
    const facts = read(form);
    const answer = await send(savePlanApi, { plan: plan.id, ...facts });
    if (answer.hasError) return answer;
    added(`Added ${facts.path}`, apiHref(plan.slug, { id: answer.data.id, groupId: facts.groupId || null }), () => send(deletePlanApi, { plan: plan.id, id: answer.data.id }));
    return answer;
  }

  return { title: "Add an API", about: "One thing someone can ask the app to do.", fields: fields({ ...NEW_API, groupId }, { groups, services: [], secrets: [] }), action: "Add API", save: add };
}

/** The one Add on APIs: an API, or a group to keep them in */
export function AddToApis({ plan, groups, first }: { plan: Place; groups: Named[]; /** There are no APIs or groups yet */ first: boolean }) {
  const added = useAdded();
  const group = addGroupForm(plan, added);
  const api = first ? undefined : addApiForm(plan, groups, groups[0]?.id ?? null, added);
  return (
    <FormButton
      look="main"
      {...(api ?? group)}
      tabs={
        api && [
          { name: "API", form: api },
          { name: "Group", form: group },
        ]
      }
    >
      <Icon name="plus" /> Add
    </FormButton>
  );
}

/** Add on a group's page */
export function AddApi({ plan, groups, groupId }: { plan: Place; groups: Named[]; groupId: string | null }) {
  return (
    <FormButton look="main" {...addApiForm(plan, groups, groupId, useAdded())}>
      <Icon name="plus" /> Add API
    </FormButton>
  );
}

export function EditApi({ plan, api, choices }: { plan: Place; api: Api; choices: ApiChoices }) {
  const { say, removeSoon } = useNotice();
  const router = useRouter();
  const { id } = api;
  const place = { plan: plan.id, id };
  const here = apiHref(plan.slug, api);

  // A new group is a new address: go there, and back again on Undo
  async function change(form: FormData) {
    const facts = read(form);
    const answer = await send(savePlanApi, { ...place, ...facts });
    if (answer.hasError) return answer;
    const there = apiHref(plan.slug, { id, groupId: facts.groupId || null });
    if (there !== here) router.replace(there);
    say({
      text: `Saved ${facts.path}`,
      undo: async () => {
        const undone = await send(savePlanApi, { ...api, ...place, groupId: api.groupId ?? "", sentBy: api.sentBy ?? "", checkedWith: api.checkedWith ?? "" });
        if (!undone.hasError && there !== here) router.replace(here);
        say({ text: undone.hasError ? undone.error.message : "Undone", bad: undone.hasError });
      },
    });
    return answer;
  }

  function remove() {
    router.push(apiGroupHref(plan.slug, api.groupId ?? "other"));
    removeSoon({ item: itemOf(plan.id, id), text: `Deleted ${api.path}`, remove: () => send(deletePlanApi, place), back: () => router.push(here) });
  }

  return (
    <FormButton title={`${api.method} ${api.path}`} about="Moving it to another group gives it a new address." fields={fields(api, choices)} save={change} remove={{ name: "Delete API", run: remove }}>
      <Icon name="edit" /> Edit API
    </FormButton>
  );
}
