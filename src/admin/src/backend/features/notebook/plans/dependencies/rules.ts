// What a dependency still needs before it's written down
import type { PlanDependency } from "@peyyala/db/peyyala/schema/index";

/** Someone else runs these, so they can go down */
const CAN_GO_DOWN: PlanDependency["kind"][] = ["service", "hosting"];
export const canGoDown = ({ kind }: Pick<PlanDependency, "kind">) => CAN_GO_DOWN.includes(kind);

/** Each dependency, with what's still missing from it */
export const withToFinish = (dependencies: PlanDependency[]) =>
  dependencies.map((dependency) => ({
    ...dependency,
    toFinish: [!dependency.does && "say what it's for", canGoDown(dependency) && !dependency.ifDown && "say what happens if it goes down"].filter((reason): reason is string => Boolean(reason)),
  }));
