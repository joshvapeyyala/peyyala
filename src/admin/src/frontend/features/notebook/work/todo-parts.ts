// What a to-do says besides its facts, in order
export const TODO_PARTS = [
  { id: "why", title: "Why it matters", example: "What goes wrong if it waits" },
  { id: "steps", title: "Steps", example: "One step per line" },
] as const;

export type TodoPart = (typeof TODO_PARTS)[number]["id"];
