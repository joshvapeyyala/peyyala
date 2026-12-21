// What an API still needs before it's written down
import type { PlanApi } from "@peyyala/db/peyyala/schema/index";

/** Another service calls it, so it has to say what happens when that goes wrong */
export const isWebhook = ({ who }: Pick<PlanApi, "who">) => who === "service";

/** Each API, with what's still missing from it */
export const withToFinish = (apis: PlanApi[]) =>
  apis.map((api) => ({
    ...api,
    /** APIs saved before Settings had none */
    checkedWith: api.checkedWith ?? null,
    toFinish: [!api.does && "say what it does", isWebhook(api) && !api.ifFails && "say what happens if it fails"].filter((reason): reason is string => Boolean(reason)),
  }));
