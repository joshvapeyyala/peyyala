// A plan's features, as its pages show them
import { statusOf } from "./plan";

/** Who can do something. The backend keeps the same ids, in plans/rules.ts. */
export const WHO = { public: "Anyone", member: "Signed-in user", admin: "Admin", you: "Only you", service: "Another service" };
export type Who = keyof typeof WHO;
export const WHO_OPTIONS = Object.entries(WHO).map(([id, name]) => ({ id, name }));

export type Feature = { id: string; areaId: string; name: string; who: Who; live: boolean; apis: string[]; note: string | null };
export type Area = { id: string; name: string; items: Feature[]; /** How many are live */ done: number };

/** Its line in an area's card */
export const featureLook = ({ live, who }: Feature) => ({ ...statusOf(live), text: WHO[who], needsYou: false });

/** Each plan's things have ids of their own; on the page they're kept apart by the plan's */
export const itemOf = (planId: string, ...ids: string[]) => [planId, ...ids].join("/");
