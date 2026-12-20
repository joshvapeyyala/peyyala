// Which day it is for you. The server may run in another time zone.
const TIME_ZONE = "Asia/Kolkata";
// Sweden writes dates the way we store them: 2026-12-07
const format = new Intl.DateTimeFormat("sv-SE", { timeZone: TIME_ZONE, dateStyle: "short" });

export const dayOf = (time: Date) => format.format(time);
export const today = () => dayOf(new Date());
