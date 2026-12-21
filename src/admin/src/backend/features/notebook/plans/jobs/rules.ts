// What a job still needs before it's written down
import type { PlanJob } from "@peyyala/db/peyyala/schema/index";

/** Each job, with what's still missing from it */
export const withToFinish = (jobs: PlanJob[]) =>
  jobs.map((job) => ({
    ...job,
    toFinish: [!job.when && "say when it runs", !job.ifFails && "say what happens if it fails"].filter((reason): reason is string => Boolean(reason)),
  }));
