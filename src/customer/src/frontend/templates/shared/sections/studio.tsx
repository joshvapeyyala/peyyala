import type { SectionProps } from "../../types";
import { SectionIntro } from "../parts/section-intro";

// What Peyyala is, above the experience on the About page
export function Studio({ site, heading }: SectionProps) {
  return (
    <section id="studio">
      <div className="wrap">
        <SectionIntro intro={site.studio} heading={heading} />
      </div>
    </section>
  );
}
