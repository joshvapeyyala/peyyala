import type { SectionProps } from "../../types";
import { AppCard } from "../parts/app-card";
import { SectionIntro } from "../parts/section-intro";

export function Work({ site, heading }: SectionProps) {
  const { work } = site;
  return (
    <section id="work">
      <div className="wrap">
        <SectionIntro intro={work} heading={heading} />
        <div className="projects">
          {work.apps.map((app) => (
            <AppCard key={app.id} app={app} liveLabel={work.liveLabel} moreLabel={work.moreLabel} />
          ))}
        </div>
      </div>
    </section>
  );
}
