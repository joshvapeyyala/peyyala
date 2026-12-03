// Small pieces used on every admin page
import type { Tone } from "../types";

export const initials = (name: string) =>
  name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export function Avatar({ name, color, className }: { name: string; color: string; className?: string }) {
  return (
    <span className={className ? `av ${className}` : "av"} style={{ background: color }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function Chip({ tone, dot, children }: { tone: Tone; dot?: boolean; children: React.ReactNode }) {
  return (
    <span className={`chip ${tone}`}>
      {dot && <i className="dot" />}
      {children}
    </span>
  );
}

/** Unread count bubble; nothing when zero */
export function Count({ n }: { n: number }) {
  return n ? <span className="count">{n}</span> : null;
}
