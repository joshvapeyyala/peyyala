import type { SkillRow as Row } from "@/frontend/content/types";
import { Chips } from "./chips";
import { Emoji } from "./emoji";

// One row of skills in Experience: a label, then its skills
export function SkillRow({ row }: { row: Row }) {
  return (
    <div className={row.isNew ? "srow is-new" : "srow"}>
      <span className="sk">
        <Emoji emoji={row.label.emoji} />
        {row.label.text}
      </span>
      <Chips items={row.skills} className="chips" isNew={row.isNew} />
    </div>
  );
}
