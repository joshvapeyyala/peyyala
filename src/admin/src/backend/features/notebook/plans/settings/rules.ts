// What a setting still needs before it's written down
import type { PlanSetting } from "@peyyala/db/peyyala/schema/index";

/** Each setting, with what's still missing from it */
export const withToFinish = (settings: PlanSetting[]) =>
  settings.map((setting) => ({
    ...setting,
    toFinish: [!setting.does && "say what it's for", !setting.how && "say where its value comes from"].filter((reason): reason is string => Boolean(reason)),
  }));
