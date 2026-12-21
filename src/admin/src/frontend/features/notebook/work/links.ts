// Where things in Work are
import type { NavGroup } from "../../../components/frame/nav";
import { formatMonth } from "../../../lib/format";
import { STATUS, type Status } from "./statuses";

export const TODO_PAGE = "/notebook/work/todo";
export const LOG_PAGE = "/notebook/work/log";

export const todoCode = (no: number) => `TD-${no}`;
export const todoHref = (no: number) => `${TODO_PAGE}/${todoCode(no)}`;
export const statusHref = (status: Status) => `${TODO_PAGE}/status/${status}`;
export const entryHref = (id: string) => `${LOG_PAGE}/${id}`;
export const monthHref = (month: string) => `${LOG_PAGE}/month/${month}`;

type Counts = { statuses: { status: Status; count: number }[]; months: { month: string; count: number }[] };

/** Work's groups in the side list */
export function workGroups({ statuses, months }: Counts): Record<string, NavGroup[]> {
  return {
    [TODO_PAGE]: statuses.map(({ status, count }) => ({ name: STATUS[status].name, href: statusHref(status), count })),
    [LOG_PAGE]: months.map(({ month, count }) => ({ name: formatMonth(month), href: monthHref(month), count })),
  };
}
