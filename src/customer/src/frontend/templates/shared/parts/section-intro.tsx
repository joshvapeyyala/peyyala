import type { SectionIntro as Intro } from "@/frontend/content/types";
import { Emoji } from "./emoji";

// The label, heading and intro paragraph that open a section
export function SectionIntro({ intro, heading: Heading = "h2" }: { intro: Intro; heading?: "h1" | "h2" }) {
  return (
    <div className="intro reveal">
      <span className="eyebrow">
        <Emoji emoji={intro.eyebrow.emoji} />
        {intro.eyebrow.text}
      </span>
      <Heading className="h2">{intro.title}</Heading>
      <p className="lead">{intro.lead}</p>
    </div>
  );
}
