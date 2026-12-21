// A plan's folders, as its page shows them

/** What a folder can hold, and the page with those. The backend keeps the same ids, in plans/rules.ts. */
export const HOLDS = {
  ui: { name: "Pages & UI", page: null },
  tables: { name: "Tables", page: "tables" },
  apis: { name: "APIs", page: "apis" },
  jobs: { name: "Jobs", page: "jobs" },
  settings: { name: "Settings", page: "settings" },
  tests: { name: "Tests", page: null },
} as const;
export type Holds = keyof typeof HOLDS;
export const HOLDS_IDS = Object.keys(HOLDS) as Holds[];
/** How many there are of each the plan has a page for */
export type HoldsCounts = Record<Exclude<Holds, "ui" | "tests">, number>;

export const KIND_OPTIONS = [
  { id: "folder", name: "Folder" },
  { id: "file", name: "File" },
];

export type Folder = {
  id: string;
  name: string;
  parent: string | null;
  folder: boolean;
  for: string | null;
  holds: Holds | null;
  naming: string | null;
  example: string | null;
  note: string | null;
  /** From the top: src/admin/ */
  path: string;
  /** What's still missing, said by the backend */
  toFinish: string[];
  /** Everything inside it, all the way down */
  count: number;
  kids: Folder[];
};

/** A file's kind, from its name: [what matches, what it is, its colour, its badge]. The first that matches wins. */
const FILE_TYPES: [RegExp, string, string, string][] = [
  [/^\.env/, "Environment settings", "#6b7f86", "⚙"],
  [/^\.git/, "Git settings", "#e8553a", "◆"],
  [/^dockerfile$/, "Docker", "#2496ed", "🐳"],
  [/\.ts$/, "TypeScript", "#3178c6", "TS"],
  [/\.tsx$/, "React (TypeScript)", "#3178c6", "TSX"],
  [/\.(js|mjs|cjs)$/, "JavaScript", "#c9a200", "JS"],
  [/\.jsx$/, "React (JavaScript)", "#149eca", "JSX"],
  [/\.json$/, "JSON", "#b8860b", "{}"],
  [/\.mdx?$/, "Markdown", "#4a8db7", "M↓"],
  [/\.(css|scss|sass)$/, "Styles", "#7a4cc2", "#"],
  [/\.html$/, "HTML", "#e44d26", "<>"],
  [/\.sql$/, "SQL", "#d17a00", "SQL"],
  [/\.(yml|yaml|toml)$/, "Config", "#b03a2e", "≡"],
  [/\.(sh|bash)$/, "Shell script", "#4eaa25", "$"],
  [/\.(svg|png|jpe?g|gif|webp|ico)$/, "Image", "#a074c4", "▣"],
  [/\.lock$/, "Lock file", "#8a8a8a", "🔒"],
  [/\.(txt|log)$/, "Text", "#8a8a8a", "≡"],
];

/** What kind of file it is, and how its badge looks */
export function fileType(name: string) {
  const found = FILE_TYPES.find(([match]) => match.test(name.toLowerCase()));
  const [, kind, color, badge] = found ?? [null, "File", "#8a8a8a", "•"];
  return { kind, color, badge };
}

/** Every folder and file, in the order the tree shows them */
export const walk = (nodes: Folder[]): Folder[] => nodes.flatMap((node) => [node, ...walk(node.kids)]);

/** The whole tree as text, the way the tree command prints it, for a README */
export function treeText(nodes: Folder[], indent = ""): string {
  return nodes
    .map((node, index) => {
      const last = index === nodes.length - 1;
      const line = `${indent}${last ? "└── " : "├── "}${node.name}${node.folder ? "/" : ""}${node.for ? `  # ${node.for}` : ""}`;
      return [line, ...(node.kids.length ? [treeText(node.kids, indent + (last ? "    " : "│   "))] : [])].join("\n");
    })
    .join("\n");
}
