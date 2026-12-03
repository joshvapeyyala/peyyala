import type { SectionProps } from "../../types";
import { AppCard } from "../parts/app-card";
import { SectionIntro } from "../parts/section-intro";

export function Work({ site }: SectionProps) {
  const { work } = site;
  return (
    <section id="work">
      <div className="wrap">
        <SectionIntro intro={work} />
        <div className="projects">
          {work.apps.map((app) => (
            <AppCard key={app.id} app={app} liveLabel={work.liveLabel} />
          ))}
        </div>
      </div>
    </section>
  );
}
