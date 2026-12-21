import type { SectionIntro as Intro } from "@/frontend/content/types";
import { Emoji } from "./emoji";

// The label, heading and intro paragraph that open a section
export function SectionIntro({ intro }: { intro: Intro }) {
  return (
    <div className="intro reveal">
      <span className="eyebrow">
        <Emoji emoji={intro.eyebrow.emoji} />
        {intro.eyebrow.text}
      </span>
      <h2 className="h2">{intro.title}</h2>
      <p className="lead">{intro.lead}</p>
    </div>
  );
}
