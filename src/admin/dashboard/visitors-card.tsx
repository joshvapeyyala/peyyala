"use client";

// Visitors: today / this week / this month (each against the same days of
// the period before), the last 30 days as bars with a hover tooltip, and
// where people came from. SAMPLE numbers until the site counts visits.
import { useRef, useState } from "react";
import { sampleSources, sampleVisits, type DayVisits } from "../mock/visits";
import { useNow } from "../components/use-now";

const fmtDay = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const fmtShort = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const dayDiff = (a: Date, b: Date) => Math.round((a.getTime() - b.getTime()) / 864e5);

/** The three tiles: how many days count now, and how far back the comparison is */
const PERIODS = [
  { id: "today", label: "Today", vs: "vs yesterday", days: () => 1, back: () => 1 },
  { id: "week", label: "This week", vs: "vs same days last week", days: (t: Date) => ((t.getDay() + 6) % 7) + 1, back: () => 7 },
  {
    id: "month", label: "This month", vs: "vs same days last month", days: (t: Date) => t.getDate(),
    back: (t: Date) => { const p = new Date(t); p.setMonth(t.getMonth() - 1); return dayDiff(t, p); },
  },
];

/** Sum of n days ending `back` days before the last day */
const sum = (visits: DayVisits[], n: number, back: number) => {
  const end = visits.length - 1 - back;
  return visits.slice(end - n + 1, end + 1).reduce((s, v) => s + v.count, 0);
};

export function VisitorsCard() {
  const now = useNow();
  return (
    <section className="card wide" aria-labelledby="visitors-h">
      <div className="card-h">
        <div>
          <h2 id="visitors-h">Visitors</h2>
          <p>People who opened peyyala.com. Each person counts once a day.</p>
        </div>
        <span className="chip warning sample" title="The site doesn't count visits yet">Sample numbers</span>
      </div>
      {now ? <Numbers today={startOfDay(now)} /> : <div style={{ height: 420 }} />}
    </section>
  );
}

function startOfDay(d: Date) {
  const day = new Date(d);
  day.setHours(0, 0, 0, 0);
  return day;
}

function Numbers({ today }: { today: Date }) {
  const visits = sampleVisits(today);
  const days = visits.slice(-30);
  const top = Math.ceil(Math.max(...days.map((v) => v.count)) / 20) * 20;
  const ticks = [top, top / 2, 0];

  return (
    <>
      <div className="stats">
        {PERIODS.map((p) => {
          const n = p.days(today);
          const current = sum(visits, n, 0);
          const before = sum(visits, n, p.back(today));
          const pct = before ? Math.round(((current - before) / before) * 100) : 0;
          const from = visits[visits.length - n].date;
          const range = n === 1 ? fmtShort(today) : `${from.getMonth() === today.getMonth() ? from.getDate() : fmtShort(from)} – ${fmtShort(today)}`;
          return (
            <div className="stat" key={p.id}>
              <span>{p.label} <span style={{ display: "inline", color: "var(--faint)" }}>· {range}</span></span>
              <b>{current.toLocaleString("en-IN")}</b>
              <small>
                <em className={pct > 0 ? "up" : pct < 0 ? "down" : ""}>{pct > 0 ? "↑ " : pct < 0 ? "↓ " : ""}{Math.abs(pct)}%</em> {p.vs}
              </small>
            </div>
          );
        })}
      </div>

      <div className="traffic">
        <BarChart days={days} top={top} ticks={ticks} />
        <div className="sources">
          <h3>Where they came from <span style={{ fontWeight: 400, color: "var(--muted)" }}>· this month</span></h3>
          {sampleSources.map((s) => (
            <div className="src" key={s.id}>
              <div><b style={{ fontWeight: 500 }}>{s.label}</b><span>{s.share}%</span></div>
              <i style={{ "--w": `${s.share}%` } as React.CSSProperties} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function BarChart({ days, top, ticks }: { days: DayVisits[]; top: number; ticks: number[] }) {
  const chart = useRef<HTMLElement>(null);
  const [tip, setTip] = useState<{ i: number; left: number; top: number } | null>(null);
  const pct = (v: number) => `${100 - (v / top) * 100}%`;

  function show(i: number, bar: HTMLElement) {
    const c = chart.current!.getBoundingClientRect();
    const r = bar.getBoundingClientRect();
    const fill = bar.firstElementChild!.getBoundingClientRect();
    setTip({ i, left: Math.min(Math.max(r.left - c.left + r.width / 2, 60), c.width - 60), top: fill.top - c.top - 8 });
  }

  const last = days.length - 1;
  return (
    <figure className="chart" ref={chart}>
      <div className="chart-h"><h3>Last 30 days</h3><span>{fmtShort(days[0].date)} – {fmtShort(days[last].date)}</span></div>
      <div className="plot">
        <div className="yaxis" aria-hidden="true">
          {ticks.map((t) => <span key={t} style={{ top: pct(t) }}>{t}</span>)}
        </div>
        <div className="bars" role="list" aria-label="Visitors per day, last 30 days" onMouseLeave={() => setTip(null)} onBlur={() => setTip(null)}>
          {ticks.slice(0, 2).map((t) => <span key={t} className="grid" style={{ top: pct(t) }} />)}
          {days.map((v, i) => (
            <button
              key={v.date.toISOString()}
              className={i === last ? "bar today" : "bar"}
              type="button"
              role="listitem"
              aria-label={`${fmtDay(v.date)}: ${v.count} visitors`}
              onMouseEnter={(e) => show(i, e.currentTarget)}
              onFocus={(e) => show(i, e.currentTarget)}
            >
              <i style={{ height: `${(v.count / top) * 100}%` }} />
            </button>
          ))}
        </div>
      </div>
      <div className="xaxis" aria-hidden="true">
        <span>{fmtShort(days[0].date)}</span><span>{fmtShort(days[14].date)}</span><span>Today</span>
      </div>
      {tip && (
        <div className="tip" role="tooltip" style={{ left: tip.left, top: tip.top }}>
          <b>{days[tip.i].count} visitors</b>
          {tip.i === last ? "Today so far" : fmtDay(days[tip.i].date)}
        </div>
      )}
    </figure>
  );
}
