"use client";

// The pop-ups that add and change a plan
import { useRouter } from "next/navigation";
import { deletePlan, savePlan } from "@/backend/features/notebook/plans/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { planHref, PLANS_PAGE } from "../links";
import { PLAN_STATUS, type Plan } from "../plan";

const STATUSES = Object.entries(PLAN_STATUS).map(([id, { name }]) => ({ id, name }));

type Basics = Pick<Plan, "name" | "live" | "for" | "about">;
const basicFields = ({ name, live, for: owner, about }: Basics): Field[] => [
  { kind: "text", name: "name", label: "Name", value: name, max: 120, example: "e.g. Onefold member app" },
  { kind: "choice", name: "status", label: "Status", value: live ? "live" : "planned", options: STATUSES, half: true },
  { kind: "text", name: "for", label: "For", hint: "a site or product", value: owner, max: 120, example: "e.g. peyyala.com", half: true },
  { kind: "words", name: "about", label: "What it does", hint: "a sentence or two", value: about, rows: 3, example: "e.g. Churches keep their members and events in one place." },
];
const basicsOf = (form: FormData) => ({ name: textOf(form, "name"), live: textOf(form, "status") === "live", for: textOf(form, "for"), about: textOf(form, "about") });

export function AddPlan() {
  const added = useAdded();

  async function add(form: FormData) {
    const basics = basicsOf(form);
    const answer = await send(savePlan, basics);
    if (answer.hasError) return answer;
    const { id, slug } = answer.data;
    added(`Added ${basics.name}`, planHref(slug), () => send(deletePlan, { id }));
    return answer;
  }

  return (
    <FormButton look="main" title="Add a plan" about="One thing you're about to build. The rest is written on its pages." fields={basicFields({ name: "", live: false, for: null, about: null })} action="Add plan" save={add}>
      <Icon name="plus" /> Add plan
    </FormButton>
  );
}

export function EditPlan({ plan }: { plan: Plan }) {
  const { save } = useSave(savePlan);
  const { removeSoon } = useNotice();
  const router = useRouter();
  const { id, slug, name, live, users, url, repo, about, not } = plan;

  const fields: Field[] = [
    ...basicFields(plan),
    { kind: "text", name: "users", label: "Who uses it", value: users, max: 200, example: "e.g. Church admins and their members" },
    { kind: "text", name: "url", label: "Live site", value: url, max: 200, example: "https://…", half: true },
    { kind: "text", name: "repo", label: "Code", value: repo, max: 200, example: "github.com/you/app", half: true },
    { kind: "words", name: "not", label: "Not doing, for now", hint: "so nobody builds it by mistake", value: not, rows: 3, example: "e.g. Payments. Push notifications. A mobile app." },
  ];
  const read = (form: FormData) => ({ ...basicsOf(form), users: textOf(form, "users"), url: textOf(form, "url"), repo: textOf(form, "repo"), not: textOf(form, "not") });

  function remove() {
    router.push(PLANS_PAGE);
    removeSoon({ item: id, text: `Deleted ${name}`, remove: () => send(deletePlan, { id }), back: () => router.push(planHref(slug)) });
  }

  return (
    <FormButton
      title="Edit the plan"
      about="Its features, tables and the rest are written on their own pages."
      fields={fields}
      save={(form) => save({ id, ...read(form) }, { said: "Saved the plan", undo: { id, name, live, for: plan.for, users, url, repo, about, not } })}
      remove={{ name: "Delete plan", run: remove }}
    >
      <Icon name="edit" /> Edit plan
    </FormButton>
  );
}
