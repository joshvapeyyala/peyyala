// A plan's jobs, as its page shows them

/** What starts a job. The backend keeps the same ids, in plans/rules.ts. */
export const TRIGGERS = {
  schedule: { name: "On a schedule", example: "e.g. Every night at 02:00", like: "work at set times, like clearing old sessions every night" },
  event: { name: "After an event", example: "e.g. After someone sends the contact form", like: "work after something happens, like emailing you a new contact message" },
};
export type Trigger = keyof typeof TRIGGERS;
export const TRIGGER_IDS = Object.keys(TRIGGERS) as Trigger[];
export const TRIGGER_OPTIONS = TRIGGER_IDS.map((id) => ({ id, name: TRIGGERS[id].name }));

export type Job = {
  id: string;
  name: string;
  trigger: Trigger;
  when: string | null;
  does: string | null;
  reads: string[];
  writes: string[];
  ifFails: string | null;
  note: string | null;
  live: boolean;
  /** What's still missing, said by the backend */
  toFinish: string[];
};
