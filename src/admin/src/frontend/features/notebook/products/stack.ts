// What a product runs on, as the pages show it
import type { Tone } from "../../../components/ui/pill";
import { todoCode } from "../work/links";
import type { Named } from "./topics";

export const SERVICE_STATE = {
  now: { name: "In use", tone: "good" },
  move: { name: "Changing soon", tone: "info" },
  plan: { name: "Planned", tone: "plain" },
  gone: { name: "Going away", tone: "bad" },
  fill: { name: "To find out", tone: "warn" },
} satisfies Record<string, { name: string; tone: Tone }>;
export type ServiceState = keyof typeof SERVICE_STATE;

export const SHARED = [
  { id: "shared", name: "Shared with other products" },
  { id: "own", name: "Each product has its own" },
];

export type Todo = { id: string; no: number; title: string };
export type Service = Named & {
  groupId: string;
  oneLine: string | null;
  state: ServiceState;
  own: boolean;
  text: string | null;
  todoId: string | null;
  /** The to-do it's waiting on, while it's still to do */
  todo: Todo | null;
  gaps: number;
};

/** How a service shows in a list: where it stands, and what it's waiting on */
export function serviceLook({ state, gaps, todo }: Pick<Service, "state" | "gaps" | "todo">) {
  const { name, tone } = SERVICE_STATE[state];
  return { name, tone, text: todo ? todoCode(todo.no) : gaps ? "to find out" : state === "now" ? "" : name.toLowerCase(), needsYou: Boolean(todo || gaps) };
}
