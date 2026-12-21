// A plan's APIs, as its pages show them
import type { Tone } from "../../../components/ui/pill";

/** How it's called, and its pill's colour. The backend keeps the same ids, in plans/rules.ts. */
export const METHODS = {
  GET: { tone: "info", about: "lists or reads" },
  POST: { tone: "good", about: "adds" },
  PUT: { tone: "warn", about: "puts in place" },
  PATCH: { tone: "warn", about: "changes" },
  DELETE: { tone: "bad", about: "removes" },
  ACTION: { tone: "plain", about: "a server action, named by its function" },
} satisfies Record<string, { tone: Tone; about: string }>;
export type Method = keyof typeof METHODS;
export const METHOD_OPTIONS = Object.entries(METHODS).map(([id, { about }]) => ({ id, name: `${id}: ${about}` }));

/** Who can call it. The backend keeps the same ids, in plans/rules.ts. */
export const WHO = { public: "Anyone", member: "Signed-in user", admin: "Admin", you: "Only you", service: "Another service" };
export type Who = keyof typeof WHO;
export const WHO_OPTIONS = Object.entries(WHO).map(([id, name]) => ({ id, name }));
/** Another service calls it: a webhook */
export const isWebhook = ({ who }: { who: Who }) => who === "service";

export type Api = {
  id: string;
  groupId: string | null;
  method: Method;
  path: string;
  who: Who;
  does: string | null;
  reads: string[];
  writes: string[];
  request: string | null;
  response: string | null;
  errors: string | null;
  live: boolean;
  sentBy: string | null;
  checkedWith: string | null;
  event: string | null;
  ifFails: string | null;
  /** What's still missing, said by the backend */
  toFinish: string[];
};
export type ApiGroup = { id: string; name: string; about: string | null; apis: Api[] };
/** Enough of an API to name it and link to it */
export type ApiLine = Pick<Api, "id" | "groupId" | "method" | "path">;

/** An error a line: "401  Please sign in" becomes its code and what it says */
export const errorsOf = (errors: string | null) =>
  (errors ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [, code, said] = line.match(/^(\d{3})\s+(.*)$/) ?? [];
      return code ? { code, said } : { code: "", said: line };
    });
