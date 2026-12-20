// What a log entry says, in order
export const ENTRY_PARTS = [
  { id: "what", title: "What we did", example: "What you did, plainly" },
  { id: "why", title: "Why", example: "Why this way" },
  { id: "instead", title: "What else we looked at", example: "What else you looked at, and why not" },
] as const;

export type EntryPart = (typeof ENTRY_PARTS)[number]["id"];
