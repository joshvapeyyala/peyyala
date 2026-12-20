// What a plan's content holds when nothing's been written yet
import type { PlanContent } from "@peyyala/db/peyyala/schema/index";

const PARTS = { areas: [], features: [] } satisfies Partial<PlanContent>;

/** Every part there, empty when nothing's written */
export const fullContent = (content: PlanContent) =>
  ({
    ...content,
    ...Object.fromEntries(Object.entries(PARTS).map(([key, empty]) => [key, content[key as keyof typeof PARTS] ?? empty])),
  }) as PlanContent & Required<Pick<PlanContent, keyof typeof PARTS>>;
export type FullContent = ReturnType<typeof fullContent>;

/** Who can do something, as the pages say it */
export const WHO = {
  public: "Anyone",
  member: "Signed-in user",
  admin: "Admin",
  you: "Only you",
  service: "Another service",
} as const;
