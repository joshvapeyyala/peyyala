"use client";

import { useSyncExternalStore } from "react";

// The current time, on the client only. The server (and the prerender)
// gets null, so pages never bake a build-time "today" into their HTML; the
// browser fills it in straight after loading. Updates every half minute.
const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, 30_000);
  return () => clearInterval(timer);
};
/* Rounded to the minute, so the value is stable between renders */
const minute = () => Math.floor(Date.now() / 60_000) * 60_000;

export function useNow(): Date | null {
  const ms = useSyncExternalStore(subscribe, minute, () => null);
  return ms === null ? null : new Date(ms);
}
