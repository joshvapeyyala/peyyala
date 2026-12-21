// What a part of the design still needs before it's finished
import type { PlanArrow, PlanPart } from "@peyyala/db/peyyala/schema/index";

/** Each part, with what's still missing from it */
export function withToFinish(parts: PlanPart[], arrows: PlanArrow[]) {
  const joined = new Set(arrows.flatMap(({ from, to }) => [from, to]));
  return parts.map((part) => ({
    ...part,
    toFinish: [!part.does && "say what it does", parts.length > 1 && !joined.has(part.id) && "connect it to another part"].filter((reason): reason is string => Boolean(reason)),
  }));
}
