// Template id → its code. Typed against the shared list, so the build fails
// if a template is listed in src/shared/lists/templates.ts but has no code here.
import { createElement } from "react";
import type { TemplateId } from "@peyyala/lists/templates";
import type { Site } from "@/frontend/content/types";
import { sharedSections } from "./shared/sections";
import { clay } from "./clay";
import { clean } from "./clean";
import { volt } from "./volt";
import type { Section, SectionId, Template } from "./types";

export const registry: Record<TemplateId, Template> = { clay, clean, volt };

/** A section of a template: its own version, or the shared one */
function sectionOf(template: Template, id: SectionId): Section {
  return template.sections[id] ?? sharedSections[id as Exclude<SectionId, "hero">];
}

/** Renders one section of a template with the site content */
export function renderSection(template: Template, id: SectionId, site: Site) {
  return createElement(sectionOf(template, id), { key: id, site });
}
