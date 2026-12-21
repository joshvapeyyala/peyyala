// Made-up numbers for the Sections page, until each section is built
import "server-only";

const counts = (...list: [count: number, label: string][]) => list.map(([count, label]) => ({ count, label }));

export const sampleSummaries = {
  home: { counts: counts([8, "you can start"], [2, "this week"], [10, "to practise"]) },
};
