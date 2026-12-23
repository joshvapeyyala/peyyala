// One page of the customer portal, drawn by a template
import type { Page } from "@/frontend/content/pages";
import type { Site } from "@/frontend/content/types";
import { Reveal } from "./shared/behaviour/reveal";
import { renderSection } from "./registry";
import type { Template } from "./types";

export function TemplatePage({ template, site, page }: { template: Template; site: Site; page: Page }) {
  return (
    <>
      {renderSection(template, "header", { site, page })}
      <main id="top" data-page={page.id}>
        {page.sections.map((id, index) => renderSection(template, id, { site, page, heading: index === 0 ? "h1" : "h2" }))}
      </main>
      {renderSection(template, "footer", { site, page })}
      <Reveal />
    </>
  );
}
