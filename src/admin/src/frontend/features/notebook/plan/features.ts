// A plan's features, as its pages show them
import type { ApiLine } from "./apis";
import { statusOf } from "./plan";

/** Who can do something. The backend keeps the same ids, in plans/rules.ts. */
export const WHO = { public: "Anyone", member: "Signed-in user", admin: "Admin", you: "Only you", service: "Another service" };
export type Who = keyof typeof WHO;
export const WHO_OPTIONS = Object.entries(WHO).map(([id, name]) => ({ id, name }));

export type Feature = { id: string; areaId: string; name: string; who: Who; live: boolean; apis: string[]; note: string | null };
export type Area = { id: string; name: string; items: Feature[]; /** How many are live */ done: number };

/** An API a feature can be built by: enough to show it, say what it does and link to it */
export type FeatureApi = ApiLine & { does: string | null };
export type FeatureApiGroup = { id: string; name: string; apis: FeatureApi[] };

/** Planned or Live, and its pill */
export const featureLook = ({ live }: Pick<Feature, "live">) => statusOf(live);

/** The APIs that build it, in the order they're listed in APIs */
export const builtBy = (feature: Pick<Feature, "apis">, groups: FeatureApiGroup[]) => groups.flatMap(({ apis }) => apis.filter(({ id }) => feature.apis.includes(id)));

/** Each plan's things have ids of their own; on the page they're kept apart by the plan's */
export const itemOf = (planId: string, ...ids: string[]) => [planId, ...ids].join("/");
