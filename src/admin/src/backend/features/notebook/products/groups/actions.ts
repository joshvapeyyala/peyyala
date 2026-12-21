"use server";

// Saves for the groups a product's guide is sorted into: Topics' categories,
// Workflows' groups, Stack's groups and who asks Questions. list says which.
import { randomUUID } from "node:crypto";
import { failure } from "@peyyala/api/response";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { id as rowId, textOrNothing, title } from "@/backend/lib/inputs";
import { changeGuide, put, shortId, take } from "../guide";
import type { FullGuide } from "../rules";

/** Each list of groups: what it's called, and the items in it */
const LISTS = {
  categories: { name: "Category", one: "category", items: (guide: FullGuide) => guide.topics.map(({ categoryId }) => categoryId) },
  workflowGroups: { name: "Group", one: "group", items: (guide: FullGuide) => guide.workflows.map(({ groupId }) => groupId) },
  serviceGroups: { name: "Group", one: "group", items: (guide: FullGuide) => guide.services.map(({ groupId }) => groupId) },
  askers: { name: "Group", one: "group", items: (guide: FullGuide) => guide.topics.flatMap(({ questions }) => questions.map(({ asker }) => asker)) },
};
const list = z.enum(Object.keys(LISTS) as [keyof typeof LISTS]);

const groupInput = z.object({ product: rowId, list, id: shortId.optional(), name: title.optional(), hint: textOrNothing(160).optional() });

export async function saveProductGroup(input: z.input<typeof groupInput>) {
  return runAction(groupInput, input, ({ product, list, id, name, hint }) =>
    changeGuide(product, (guide) => {
      const groups = guide[list];
      const { one, name: Name } = LISTS[list];
      if (!id && !name) return failure(400, "Give it a name", { field: "name" });
      if (name && groups.some((other) => other.id !== id && other.name.toLowerCase() === name.toLowerCase())) {
        return failure(409, `There's already a ${one} called ${name}`, { field: "name" });
      }
      return put(groups, id, { name, hint }, () => ({ id: randomUUID(), name: name!, hint: null }), Name);
    }),
  );
}

const deleteInput = z.object({ product: rowId, list, id: shortId });

/** Deletes a group with nothing in it */
export async function deleteProductGroup(input: z.input<typeof deleteInput>) {
  return runAction(deleteInput, input, ({ product, list, id }) =>
    changeGuide(product, (guide) => {
      const { items, name } = LISTS[list];
      return items(guide).includes(id) ? failure(409, "It still has things in it. Move or delete them first.") : take(guide[list], id, name);
    }),
  );
}
