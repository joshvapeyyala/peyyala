// Inbox helpers: file chips, their local time, and "waiting on you"
import { FILE_TYPES } from "../options";
import type { Attachment, Conversation } from "../types";

export const lastMsg = (c: Conversation) => c.msgs[c.msgs.length - 1];
export const fmtSize = (bytes: number) => (bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`);

/** A file: coloured type badge, name and size. Removable while composing. */
export function FileChip({ file, onRemove, onDownload }: { file: Attachment; onRemove?: () => void; onDownload?: () => void }) {
  const ext = (file.name.split(".").pop() ?? "").toLowerCase();
  return (
    <button className="att" type="button" title={`${onRemove ? "Remove" : "Download"} ${file.name}`} onClick={onRemove ?? onDownload}>
      <i style={{ background: FILE_TYPES[ext] ?? "#5D6074" }}>{ext.slice(0, 4).toUpperCase()}</i>
      <span><b>{file.name}</b><small>{file.size}</small></span>
      {onRemove && <span className="x" aria-hidden="true">×</span>}
    </button>
  );
}

/** Minutes from UTC for a time zone at this moment ("Asia/Kolkata" → 330) */
function zoneOffset(tz: string, now: Date) {
  const part = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" })
    .formatToParts(now).find((p) => p.type === "timeZoneName")?.value ?? "";
  const m = part.match(/([+-])(\d{2}):?(\d{2})?/);
  return m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0)) : 0;
}

/**
 * Their local time now, and how far it is from mine.
 * tz: the browser time zone the form sent. offset: minutes from UTC, from an email's Date header.
 */
export function theirTime(now: Date, tz?: string, offset?: number) {
  let time: string;
  if (tz) {
    time = new Intl.DateTimeFormat("en-IN", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZoneName: "short" })
      .format(now).replace(/GMT\+0$/, "GMT");
  } else {
    const o = offset ?? 0;
    const d = new Date(now.getTime() + o * 60_000);
    const a = Math.abs(o);
    time = `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")} GMT${o < 0 ? "-" : "+"}${Math.floor(a / 60)}${a % 60 ? `:${String(a % 60).padStart(2, "0")}` : ""}`;
  }
  const mine = zoneOffset(Intl.DateTimeFormat().resolvedOptions().timeZone, now);
  const diff = (tz ? zoneOffset(tz, now) : offset ?? 0) - mine;
  if (!diff) return { time, note: "Same time zone as you" };
  const h = Math.floor(Math.abs(diff) / 60), m = Math.abs(diff) % 60;
  return { time, note: `${h}h${m ? ` ${m}m` : ""} ${diff < 0 ? "behind" : "ahead of"} you` };
}

/** Waiting on you: their message is the last one */
export function waiting(c: Conversation) {
  const last = lastMsg(c);
  if (last.from !== "them") return { text: "No, you replied last", wait: false };
  const day = [...c.msgs].reverse().find((m) => m.day)?.day;
  return { text: `Since ${day ? `${day.toLowerCase()}, ` : ""}${last.time}`, wait: true };
}
