// THE list of customer-portal templates. Both portals rely on it:
// - the admin portal draws its Appearance cards and checks a save against it;
// - the customer portal's registry must give every id here its code.
// Add a template: add it here, then give it a folder in
//   src/customer/src/frontend/templates and a line in its registry.ts,
//   and draw its sharing picture: "pnpm share-pictures <id>".
export const templates = [
  {
    id: "clay",
    label: "Clay",
    description: "Soft clay shapes and pastel colours.",
  },
  {
    id: "clean",
    label: "Clean",
    description: "White, one blue accent and hairline cards.",
  },
  {
    id: "volt",
    label: "Volt",
    description: "Electric lime on black, bold italic headings and diagonal cuts.",
  },
] as const;

export type TemplateId = (typeof templates)[number]["id"];

export const defaultTemplate: TemplateId = "clay";

export const templateIds = templates.map((template) => template.id);

export function isTemplateId(value: unknown): value is TemplateId {
  return templateIds.includes(value as TemplateId);
}

/** Where the admin previews a template, live or not (src/customer/src/proxy.ts lets it through) */
export const PREVIEW_PARAM = "preview";
export const templatePreviewPath = (id: TemplateId) => `/${id}?${PREVIEW_PARAM}`;
