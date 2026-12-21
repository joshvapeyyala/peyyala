// The customer portal's one page, drawn by a template
import type { Site } from "@/frontend/content/types";
import { Reveal } from "./shared/behaviour/reveal";
import { renderSection } from "./registry";
import { pageSections, type Template } from "./types";

export function TemplatePage({ template, site }: { template: Template; site: Site }) {
  return (
    <>
      {renderSection(template, "header", site)}
      <main id="top">{pageSections.map((id) => renderSection(template, id, site))}</main>
      {renderSection(template, "footer", site)}
      <Reveal />
    </>
  );
}
