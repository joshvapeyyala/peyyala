"use client";

// Add on a part's first page (an item or a group, as tabs), and on a group's page
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useAdded } from "../../../../components/ui/use-added";
import { GROUP_KINDS, type GroupKind } from "../groups";
import { addGroupForm } from "./group-forms";
import { addQuestionForm } from "./questions";
import { addServiceForm } from "./service-forms";
import { addTopicForm, type AddTo } from "./topic-forms";
import { addWorkflowForm } from "./workflow-forms";

/** What adds an item to a group of each kind */
const ITEM_FORM = { categories: addTopicForm, workflowGroups: addWorkflowForm, serviceGroups: addServiceForm, askers: addQuestionForm };

const capital = (word: string) => `${word[0].toUpperCase()}${word.slice(1)}`;

export function AddToPart({ kind, ...to }: AddTo & { kind: GroupKind }) {
  const added = useAdded();
  const { item, one } = GROUP_KINDS[kind];
  const group = addGroupForm(to.product, kind, added);
  // An item needs a group to go in
  const itemForm = to.groups.length ? ITEM_FORM[kind](to, added) : undefined;
  const tabs = itemForm && [
    { name: capital(item), form: itemForm },
    { name: capital(one), form: group },
  ];
  return (
    <FormButton look="main" {...(itemForm ?? group)} tabs={tabs}>
      <Icon name="plus" /> Add
    </FormButton>
  );
}

export function AddToGroup({ kind, ...to }: AddTo & { kind: GroupKind }) {
  const form = ITEM_FORM[kind](to, useAdded());
  return (
    form && (
      <FormButton look="main" {...form}>
        <Icon name="plus" /> Add {GROUP_KINDS[kind].item}
      </FormButton>
    )
  );
}
