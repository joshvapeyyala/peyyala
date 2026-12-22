// Days and counts as people read them. Days come in as "2026-12-07".
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** 7 Dec */
export function formatDay(day: string) {
  const [, month, date] = day.split("-").map(Number);
  return `${date} ${MONTHS[month - 1]}`;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** Monday, from a day */
export const formatWeekday = (day: string) => WEEKDAYS[new Date(day).getUTCDay()];

/** 7 Dec 2026 */
export const formatDate = (day: string) => `${formatDay(day)} ${day.slice(0, 4)}`;

/** Dec 2026, from a day or just "2026-12" */
export const formatMonth = (month: string) => `${MONTHS[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

/** The day so many days later */
export const addDays = (day: string, days: number) => new Date(Date.parse(day) + days * 86_400_000).toISOString().slice(0, 10);
