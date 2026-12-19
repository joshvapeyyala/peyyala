// What the Sections page shows: each section in a few numbers
import "server-only";
import { sampleSummaries } from "./sample";
import { getWorkCounts } from "./work/data";

export async function getSummaries() {
  // Checks it's you, too
  const { canStart, statuses, entries } = await getWorkCounts();
  const countOf = (status: string) => statuses.find((found) => found.status === status)?.count ?? 0;
  const work = {
    counts: [
      { count: canStart, label: "you can start" },
      { count: countOf("progress"), label: "in progress" },
      { count: countOf("done"), label: "done" },
      { count: entries, label: "log entries" },
    ],
  };
  return { ...sampleSummaries, work };
}
