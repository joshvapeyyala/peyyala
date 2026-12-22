// When a to-do is due, as Home says it
import { formatDay, formatWeekday, plural } from "../../../lib/format";
import type { TodoLine } from "../work/components/todo-rows";

export const daysLate = (inDays: number) => `${plural(-inDays, "day")} late`;

/** Due Friday, Due 29 Dec, 2 days late */
export function dueWords({ dueOn, dueInDays }: Pick<TodoLine, "dueOn" | "dueInDays">) {
  if (!dueOn || dueInDays === undefined) return "No due date";
  if (dueInDays < 0) return daysLate(dueInDays);
  if (dueInDays < 2) return dueInDays ? "Due tomorrow" : "Due today";
  return `Due ${dueInDays < 7 ? formatWeekday(dueOn) : formatDay(dueOn)}`;
}
