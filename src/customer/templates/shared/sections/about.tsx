import type { SectionProps } from "../../types";
import { Emoji } from "../parts/emoji";
import { SectionIntro } from "../parts/section-intro";
import { SkillRow } from "../parts/skill-row";
import { TimelineItem } from "../parts/timeline-item";

// Experience: intro, skills and résumé on the left, the timeline on the right
export function About({ site }: SectionProps) {
  const { about, work } = site;
  return (
    <section id="about">
      <div className="wrap xp">
        <div className="xp-side">
          <SectionIntro intro={about} />
          <div className="skillrows reveal" aria-label="Skills">
            {about.skills.map((row) => (
              <SkillRow key={row.id} row={row} />
            ))}
          </div>
          <a className="btn resume reveal" href={about.resume.href}>
            {about.resume.text} <Emoji emoji={about.resume.emoji} />
          </a>
        </div>
        <div className="tl2 reveal">
          {about.timeline.map((entry) => (
            <TimelineItem key={entry.id} entry={entry} apps={work.apps} />
          ))}
        </div>
      </div>
    </section>
  );
}
