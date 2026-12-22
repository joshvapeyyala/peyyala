"use client";

// The date, the time and a greeting. They stay right while the page is open.
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./greeting.module.css";

/** Until which hour each one is said */
const HELLO = [
  { until: 5, words: "Good night" },
  { until: 12, words: "Good morning" },
  { until: 17, words: "Good afternoon" },
  { until: 21, words: "Good evening" },
  { until: 24, words: "Good night" },
];

// The same time zone as the server's "today" (backend/lib/today.ts), so both agree
const format = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

function read(time: number) {
  // Put together by hand: the server and the browser don't write "pm" the same way
  const part = Object.fromEntries(format.formatToParts(time).map(({ type, value }) => [type, value]));
  const hour = Number(part.hour);
  return {
    day: `${part.weekday} ${part.day} ${part.month}`,
    clock: `${hour % 12 || 12}:${part.minute} ${hour < 12 ? "am" : "pm"}`,
    hello: HELLO.find(({ until }) => hour < until)!.words,
  };
}

/** now: the server's time, so the first thing you see is already right */
export function Greeting({ now }: { now: number }) {
  const [time, setTime] = useState(now);
  const { refresh } = useRouter();
  const { day, clock, hello } = read(time);

  useEffect(() => {
    const timer = setInterval(() => setTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Past midnight, everything else on the page is about a new day too
  const loadedOn = read(now).day;
  useEffect(() => {
    if (day !== loadedOn) refresh();
  }, [day, loadedOn, refresh]);

  return (
    <header>
      <p className={styles.time}>
        {day} · {clock}
      </p>
      <h1>{hello}</h1>
    </header>
  );
}
