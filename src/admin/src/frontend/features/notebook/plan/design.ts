// A plan's system design, as its pages show it: the kinds of part, how arrows
// talk, and where each arrow is drawn

/** Each kind of part: its colour, its icon (a 16×16 path), what it is, and an example of what it's built with.
 *  The backend keeps the same ids, in plans/rules.ts. */
export const KINDS = {
  user: { name: "People", colour: "#6b5bd2", icon: "M8 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM3 14c.6-2.8 2.6-4.3 5-4.3s4.4 1.5 5 4.3", about: "Who uses it: visitors, admins, phones", tech: "e.g. browsers and phones" },
  web: { name: "Web app", colour: "#2f7dd1", icon: "M2 3.5h12v9H2zM2 6h12", about: "The pages people see", tech: "e.g. Next.js" },
  api: { name: "API", colour: "#2e7d5b", icon: "M2.5 2.5h11V7h-11zM2.5 9h11v4.5h-11zM5 4.75h.01M5 11.25h.01", about: "Server: takes requests and does the work", tech: "e.g. Next.js" },
  worker: { name: "Worker", colour: "#b26a00", icon: "M13 8a5 5 0 1 1-1.5-3.5M13 2.5V5h-2.5", about: "Runs jobs in the background", tech: "e.g. a cron job" },
  db: { name: "Database", colour: "#c0392b", icon: "M3 4c0-1.1 2.2-2 5-2s5 .9 5 2-2.2 2-5 2-5-.9-5-2zM3 4v8c0 1.1 2.2 2 5 2s5-.9 5-2V4M3 8c0 1.1 2.2 2 5 2s5-.9 5-2", about: "Keeps the data", tech: "e.g. PostgreSQL" },
  cache: { name: "Cache", colour: "#c99400", icon: "M9 1.5L3.5 9H8l-1 5.5L12.5 7H8z", about: "Keeps answers close so they come back fast", tech: "e.g. Redis" },
  queue: { name: "Queue", colour: "#8e44ad", icon: "M2.5 4.5h8M2.5 8h8M2.5 11.5h8M12 6l2 2-2 2", about: "Holds work until a worker picks it up", tech: "e.g. a jobs table" },
  store: { name: "Storage", colour: "#5d6d7e", icon: "M2 3h12v3H2zM3 6v7h10V6M6.5 8.5h3", about: "Keeps uploads and other files", tech: "e.g. Amazon S3" },
  ext: { name: "Service", colour: "#16a085", icon: "M4.5 12.5a3 3 0 0 1-.4-6 4 4 0 0 1 7.7-1 2.8 2.8 0 0 1 .7 5.5c-.2.9-1 1.5-2 1.5z", about: "Outside service, run by another company", tech: "e.g. Amazon SES" },
};
export type Kind = keyof typeof KINDS;
export const KIND_OPTIONS = Object.entries(KINDS).map(([id, { name }]) => ({ id, name }));

/** How one part talks to another: in the form, and under the drawing */
export const HOWS = {
  call: { name: "Asks and waits for an answer", short: "asks and waits" },
  send: { name: "Sends and moves on", short: "sends and moves on" },
  read: { name: "Reads and writes", short: "reads and writes" },
  hook: { name: "Calls back (a webhook)", short: "calls back (webhook)" },
};
export type How = keyof typeof HOWS;
export const HOW_OPTIONS = Object.entries(HOWS).map(([id, { name }]) => ({ id, name }));

export type Part = { id: string; name: string; kind: Kind; x: number; y: number; does: string | null; tech: string | null; ifStops: string | null; whenBusy: string | null; dep: string | null; /** What's still missing */ toFinish: string[] };
export type Arrow = { id: string; from: string; to: string; how: How; what: string | null; note: string | null };
export type FlowStep = { id: string; arrowId: string; say: string | null };
export type Flow = { id: string; name: string; steps: FlowStep[] };
export type Decision = { id: string; chose: string; why: string | null; insteadOf: string | null };
export type Design = { parts: Part[]; arrows: Arrow[]; flows: Flow[]; decisions: Decision[]; /** What a part can say it's the same as */ dependencies: { id: string; name: string }[] };

/** The size of a part in the drawing */
export const BOX = { width: 176, height: 58 };

/** "Admin server → Database" */
export const arrowName = (parts: Part[], { from, to }: Pick<Arrow, "from" | "to">) => {
  const nameOf = (id: string) => parts.find((part) => part.id === id)?.name ?? "?";
  return `${nameOf(from)} → ${nameOf(to)}`;
};

/** The arrow's curve, from the side of one box that faces the other, and its middle for the label.
 *  Two arrows between the same pair sit a little apart. */
export function arrowPath(parts: Pick<Part, "id" | "x" | "y">[], arrows: Arrow[], arrow: Arrow) {
  const a = parts.find(({ id }) => id === arrow.from);
  const b = parts.find(({ id }) => id === arrow.to);
  if (!a || !b) return null;
  const { width: W, height: H } = BOX;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const across = Math.abs(dx) * H > Math.abs(dy) * W;
  const back = arrows.some((other) => other.from === arrow.to && other.to === arrow.from);
  const off = back ? (arrow.from < arrow.to ? -9 : 9) : 0;
  const [x1, y1, x2, y2] = across
    ? [a.x + (dx > 0 ? W : 0), a.y + H / 2 + off, b.x + (dx > 0 ? 0 : W), b.y + H / 2 + off]
    : [a.x + W / 2 + off, a.y + (dy > 0 ? H : 0), b.x + W / 2 + off, b.y + (dy > 0 ? 0 : H)];
  const bend = Math.max(30, (across ? Math.abs(x2 - x1) : Math.abs(y2 - y1)) / 2);
  const way = Math.sign(across ? x2 - x1 : y2 - y1) || 1;
  const c = across ? [x1 + way * bend, y1, x2 - way * bend, y2] : [x1, y1 + way * bend, x2, y2 - way * bend];
  return { d: `M${x1} ${y1}C${c.join(" ")} ${x2} ${y2}`, mx: (x1 + 3 * c[0] + 3 * c[2] + x2) / 8, my: (y1 + 3 * c[1] + 3 * c[3] + y2) / 8 };
}

/** What stops working when this part stops: everything that asks it or reads from it, and what asks those */
export function stopsWith(arrows: Arrow[], id: string) {
  const out = new Set<string>();
  const follow = (part: string) =>
    arrows.forEach(({ from, to, how }) => {
      if (to === part && (how === "call" || how === "read") && from !== id && !out.has(from)) {
        out.add(from);
        follow(from);
      }
    });
  follow(id);
  return out;
}

/** How big the drawing is: room for every part, and never smaller than a screen's worth */
export const drawingSize = (parts: Pick<Part, "x" | "y">[]) => ({
  width: Math.max(820, ...parts.map(({ x }) => x + BOX.width + 24)),
  height: Math.max(300, ...parts.map(({ y }) => y + BOX.height + 60)),
});
