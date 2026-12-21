// A plan's dependencies, as its pages show them

/** Each kind, in order: its page's name, its short name in the side list, what it is, and examples.
 *  The backend keeps the same ids, in plans/rules.ts. */
export const DEPENDENCY_KINDS = {
  service: { name: "Services", short: "Services", about: "Run by another company; you call it over the internet", examples: "Google sign-in, Amazon SES" },
  library: { name: "Libraries", short: "Libraries", about: "Code you install into the app", examples: "drizzle-orm, zod" },
  hosting: { name: "Hosting and infrastructure", short: "Hosting", about: "Where it runs, stores data and gets its traffic", examples: "PostgreSQL, Cloudflare DNS" },
  tools: { name: "Build and dev tools", short: "Dev tools", about: "Used while you write and build it; nothing of it ships to the live site", examples: "TypeScript, ESLint, pnpm" },
};
export type DependencyKind = keyof typeof DEPENDENCY_KINDS;
export const KIND_IDS = Object.keys(DEPENDENCY_KINDS) as DependencyKind[];
export const DEPENDENCY_KIND_OPTIONS = KIND_IDS.map((id) => ({ id, name: DEPENDENCY_KINDS[id].name }));

/** Where a library's code runs */
export const RUNS = { both: "Browser and server", server: "Server only", build: "Build only" };
export type Runs = keyof typeof RUNS;
export const RUN_OPTIONS = Object.entries(RUNS).map(([id, name]) => ({ id, name }));

export type Dependency = {
  id: string;
  kind: DependencyKind;
  name: string;
  does: string | null;
  live: boolean;
  version: string | null;
  cost: string | null;
  url: string | null;
  ifDown: string | null;
  note: string | null;
  runs: Runs | null;
  kb: number | null;
  diskMb: number | null;
  apis: string[];
  /** What's still missing */
  toFinish: string[];
  /** The parts of the design built with it */
  usedBy: string[];
  /** Names of the settings it needs */
  settings: string[];
};

/** Libraries and tools have a size: only code that runs in the browser adds to the download */
export const isSized = (kind: DependencyKind) => kind === "library" || kind === "tools";

/** Its size or its cost, in a few words */
export function costOrSize({ kind, runs, kb, diskMb, cost }: Pick<Dependency, "kind" | "runs" | "kb" | "diskMb" | "cost">) {
  if (!isSized(kind)) return cost;
  if (runs === "both") return kb ? `≈ ${kb} KB in the browser` : "In the browser, size not said";
  const where = runs && RUNS[runs];
  return where ? [where, diskMb && `≈ ${diskMb} MB on disk`].filter(Boolean).join(", ") : null;
}
