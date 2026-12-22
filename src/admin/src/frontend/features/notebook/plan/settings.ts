// A plan's settings, as its page shows them

export type Setting = {
  id: string;
  name: string;
  group: string | null;
  does: string | null;
  secret: boolean;
  setLive: boolean;
  local: string | null;
  liveValue: string | null;
  how: string | null;
  dep: string | null;
  note: string | null;
  /** What's still missing, said by the backend */
  toFinish: string[];
};
/** Whether the live server has it, as a pill */
export const setLookOf = (setLive: boolean) => (setLive ? ({ name: "Set live", tone: "good" } as const) : ({ name: "Not set", tone: "info" } as const));
export type SettingGroup = { id: string; name: string; settings: Setting[] };

/** Yes-or-no answers in a pop-up, by what they mean */
export const SECRET_OPTIONS = [
  { id: "no", name: "No: its value can go here" },
  { id: "yes", name: "Yes: only where it comes from" },
];
export const SET_LIVE_OPTIONS = [
  { id: "no", name: "Not yet" },
  { id: "yes", name: "Yes, in .env on the server" },
];
