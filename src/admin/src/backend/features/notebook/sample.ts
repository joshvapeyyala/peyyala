// Made-up numbers for the Sections page, until the Notebook's tables exist
import "server-only";

const counts = (...list: [count: number, label: string][]) => list.map(([count, label]) => ({ count, label }));

export const sampleSummaries = {
  home: { counts: counts([8, "you can start"], [2, "this week"], [10, "to practise"]) },
  plan: { counts: counts([3, "plans"], [57, "tables"], [67, "APIs"], [3, "APIs live"]), last: { emoji: "🧩", name: "Admin" } },
  products: { counts: counts([5, "products"], [3, "live"], [55, "topics"], [50, "questions"]), last: { emoji: "🩺", name: "CareDeck" } },
  learn: { counts: counts([13, "topics"], [29, "questions"], [3, "you can answer"], [2, "not yet"]) },
  work: { counts: counts([8, "you can start"], [1, "in progress"], [8, "done"], [9, "log entries"]) },
};
