import type { SectionProps } from "../../types";
import { Flow } from "../parts/flow";

// How working together goes, on its own (the Contact page)
export function FlowSection({ site }: SectionProps) {
  return (
    <section id="flow">
      <div className="wrap">
        <Flow services={site.services} />
      </div>
    </section>
  );
}
