// The template this request draws. It comes from the [template] segment
// that proxy.ts rewrites "/" to, so each template is prerendered once
// and the request picks one. An id that isn't a template is a 404.
import { notFound } from "next/navigation";
import { template } from "next/root-params";
import { isTemplateId, templateIds } from "@peyyala/lists/templates";
import { registry } from "./registry";

export async function currentTemplate() {
  const id = await template();
  if (!isTemplateId(id)) notFound();
  return { id, template: registry[id] };
}

/** One prerendered copy of the page per template */
export function templateParams() {
  return templateIds.map((id) => ({ template: id }));
}
