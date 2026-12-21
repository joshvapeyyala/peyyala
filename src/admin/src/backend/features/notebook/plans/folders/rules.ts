// The folder tree: each folder or file points at the folder it's in
import type { PlanFolder } from "@peyyala/db/peyyala/schema/index";

/** Everything inside a folder, all the way down */
export function inside(folders: PlanFolder[], id: string): PlanFolder[] {
  const kids = folders.filter(({ parent }) => parent === id);
  return kids.flatMap((kid) => [kid, ...inside(folders, kid.id)]);
}

/** Its path from the top: src/admin/ for a folder, src/admin/package.json for a file */
export function pathOf(folders: PlanFolder[], folder: PlanFolder) {
  const names = [folder.name];
  for (let up = folders.find(({ id }) => id === folder.parent); up; up = folders.find(({ id }) => id === up!.parent)) names.unshift(up.name);
  return names.join("/") + (folder.folder ? "/" : "");
}

/** Folders first, then files, each by name, the way an editor lists them */
export const byKindAndName = (a: PlanFolder, b: PlanFolder) => Number(b.folder) - Number(a.folder) || a.name.localeCompare(b.name, "en", { sensitivity: "base" });

/** What a folder or file still needs before it's written down */
export const toFinishOf = (folder: PlanFolder) => [!folder.for && (folder.folder ? "say what goes in it" : "say what it's for")].filter((reason): reason is string => Boolean(reason));
