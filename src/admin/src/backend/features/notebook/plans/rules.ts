// What a plan's content holds when nothing's been written yet
import type { PlanApiMethod, PlanApiWho, PlanArrowHow, PlanJobTrigger, PlanContent, PlanDependencyKind, PlanDependencyRuns, PlanEssentialAnswer, PlanFolderHolds, PlanOnDelete, PlanPartKind } from "@peyyala/db/peyyala/schema/index";

const PARTS = { areas: [], features: [], parts: [], arrows: [], flows: [], decisions: [], dependencies: [], tableGroups: [], tables: [], apiGroups: [], apis: [], jobs: [], settings: [], folders: [], essentials: [] } satisfies Partial<PlanContent>;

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

/** The kinds of part, and the ways one talks to another. The pages keep the same ids, in plan/design.ts. */
export const PART_KINDS = ["user", "web", "api", "worker", "db", "cache", "queue", "store", "ext"] as const satisfies PlanPartKind[];
export const ARROW_HOWS = ["call", "send", "read", "hook"] as const satisfies PlanArrowHow[];

/** The kinds of dependency, and where one can run. The pages keep the same ids, in plan/dependencies.ts. */
export const DEPENDENCY_KINDS = ["service", "library", "hosting", "tools"] as const satisfies PlanDependencyKind[];
export const DEPENDENCY_RUNS = ["both", "server", "build"] as const satisfies PlanDependencyRuns[];

/** What a column can do when the row it points to is deleted. The pages keep the same ids, in plan/tables.ts. */
export const ON_DELETE = ["cascade", "set null"] as const satisfies PlanOnDelete[];

/** How an API is called, and who can call it. The pages keep the same ids, in plan/apis.ts. */
export const API_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "ACTION"] as const satisfies PlanApiMethod[];
export const API_WHO = ["public", "member", "admin", "you", "service"] as const satisfies PlanApiWho[];

/** What starts a job. The pages keep the same ids, in plan/jobs.ts. */
export const JOB_TRIGGERS = ["schedule", "event"] as const satisfies PlanJobTrigger[];

/** What a folder can hold. The pages keep the same ids, in plan/folders.ts. */
export const FOLDER_HOLDS = ["ui", "tables", "apis", "jobs", "settings", "tests"] as const satisfies PlanFolderHolds[];

/** A plan's answer to an essential, and when one is needed. The pages keep the same ids, in plan/essentials.ts. */
export const ESSENTIAL_ANSWERS = ["done", "planned", "no"] as const satisfies PlanEssentialAnswer[];
export const ESSENTIAL_LEVELS = ["launch", "later"] as const;

/** A group's id in an address: "Sign-in" is sign-in */
export const anchorOf = (group: string) => group.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "other";
