"use server";

// Saves for a plan's Folders. To add one, leave out its id. To change one,
// send its id and only what changed. Deleting a folder deletes what's in it.
import { randomUUID } from "node:crypto";
import { failure } from "@peyyala/api/response";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { id as uuid, textOrNothing } from "@/backend/lib/inputs";
import { put, shortId, take } from "../../products/guide";
import { changePlan } from "../content";
import { FOLDER_HOLDS } from "../rules";
import { inside } from "./rules";

const plan = uuid;
const inPlan = z.object({ plan, id: shortId });
const nothing = z.literal("").transform(() => null);

const folderInput = z.object({
  plan,
  id: shortId.optional(),
  name: z
    .string()
    .trim()
    .min(1, "Give it a name")
    .max(120, "Keep it under 120 characters")
    .refine((name) => !name.includes("/") && !name.includes("\\"), "A name can't have / in it. Pick the folder it's in from In.")
    .refine((name) => name !== "." && name !== "..", "Pick another name")
    .optional(),
  parent: shortId.or(nothing).nullable().optional(),
  /** Only when adding: a folder stays a folder */
  folder: z.boolean().optional(),
  for: textOrNothing(600).optional(),
  holds: z.enum(FOLDER_HOLDS).or(nothing).nullable().optional(),
  naming: textOrNothing(120).optional(),
  example: textOrNothing(120).optional(),
  note: textOrNothing(1000).optional(),
});

export async function savePlanFolder(input: z.input<typeof folderInput>) {
  return runAction(folderInput, input, ({ plan, id, folder, ...change }) =>
    changePlan(plan, ({ folders }) => {
      if (!id && !change.name) return failure(400, "Give it a name", { field: "name" });
      const current = folders.find((other) => other.id === id);
      if (id && !current) return failure(404, "It isn't there any more. Reload the page.");
      const isFolder = current?.folder ?? folder ?? true;
      const parent = change.parent === undefined ? (current?.parent ?? null) : change.parent;
      if (parent) {
        const where = folders.find((other) => other.id === parent);
        if (!where?.folder) return failure(400, "That folder isn't there any more. Reload the page.", { field: "parent" });
        if (id && (parent === id || inside(folders, id).some((under) => under.id === parent))) return failure(400, "A folder can't go inside itself", { field: "parent" });
      }
      const name = change.name ?? current?.name;
      const same = folders.find((other) => other.id !== id && other.parent === parent && other.folder === isFolder && other.name.toLowerCase() === name?.toLowerCase());
      if (same) return failure(409, `There's already a ${isFolder ? "folder" : "file"} called ${same.name} there`, { field: "name" });
      // How files are named, and an example, are for folders
      if (!isFolder) Object.assign(change, { naming: null, example: null });
      const fresh = () => ({ id: randomUUID(), name: change.name!, parent: null, folder: isFolder, for: null, holds: null, naming: null, example: null, note: null });
      return put(folders, id, change, fresh, isFolder ? "Folder" : "File");
    }),
  );
}

/** Deletes a folder and everything in it, or a file */
export async function deletePlanFolder(input: z.input<typeof inPlan>) {
  return runAction(inPlan, input, ({ plan, id }) =>
    changePlan(plan, ({ folders }) => {
      const gone = new Set(inside(folders, id).map((under) => under.id));
      const deleted = take(folders, id, "Folder");
      if (!deleted.hasError) folders.splice(0, folders.length, ...folders.filter((under) => !gone.has(under.id)));
      return deleted;
    }),
  );
}
