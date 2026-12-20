// What the Sections page shows: each section in a few numbers
import "server-only";
import { getLearnCounts } from "./learn/data";
import { getPlanCounts } from "./plans/data";
import { getProductCounts } from "./products/data";
import { sampleSummaries } from "./sample";
import { getWorkCounts } from "./work/data";

export async function getSummaries() {
  // Each checks it's you, too
  const [{ canStart, statuses, entries }, { topics, questions }, products, plans] = await Promise.all([getWorkCounts(), getLearnCounts(), getProductCounts(), getPlanCounts()]);
  const countOf = (status: string) => statuses.find((found) => found.status === status)?.count ?? 0;
  const learn = {
    counts: [
      { count: topics, label: "topics" },
      { count: questions.all, label: "questions" },
      { count: questions.knew, label: "you can answer" },
      { count: questions.miss, label: "not yet" },
    ],
  };
  const work = {
    counts: [
      { count: canStart, label: "you can start" },
      { count: countOf("progress"), label: "in progress" },
      { count: countOf("done"), label: "done" },
      { count: entries, label: "log entries" },
    ],
  };
  return { ...sampleSummaries, learn, work, products: { counts: products }, plan: { counts: plans } };
}
