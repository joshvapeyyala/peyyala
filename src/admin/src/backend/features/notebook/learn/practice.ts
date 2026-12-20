// What the Practice pages show: the rounds you can start, how you're doing, and
// a round's cards. They're the topics' questions, and the whys in your log.
import "server-only";
import { logEntries } from "@peyyala/db/peyyala/schema/index";
import { desc, isNotNull } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/session";
import { today as dayToday } from "@/backend/lib/today";
import { beside, countUp, loadLearn } from "./data";
import { cardsFor, isRound, resultOf, ROUND_IDS } from "./rules";

/** Every card there is, once per request */
export const loadCards = cache(async () => {
  await requireAdmin();
  const [{ categories }, entries] = await Promise.all([loadLearn(), db().select().from(logEntries).where(isNotNull(logEntries.why)).orderBy(desc(logEntries.day))]);
  const today = dayToday();

  const questions = categories.flatMap((category) =>
    category.topics.flatMap((topic) =>
      topic.questions.map(({ id, question, answer, result, answeredOn }) => ({ kind: "question" as const, id, question, answer, result, answeredOn, categoryId: category.id, from: { id: topic.id, name: topic.name } })),
    ),
  );
  const decisions = entries.map((entry) => ({
    kind: "entry" as const,
    id: entry.id,
    question: `“${entry.title}”. Why did you do it that way?`,
    answer: [entry.why, entry.instead && `What else we looked at: ${entry.instead}`].filter(Boolean).join("\n\n"),
    result: resultOf(entry, today),
    answeredOn: entry.answeredOn,
    categoryId: undefined,
    from: { id: entry.id, name: entry.title },
  }));
  return { categories, questions, decisions, all: [...questions, ...decisions] };
});

type Card = Awaited<ReturnType<typeof loadCards>>["all"][number];

export const countsOf = (cards: Card[]) => countUp(cards.map(({ result }) => result));
const roundsOf = (cards: Card[]) => ROUND_IDS.map((id) => ({ id, count: cardsFor(id, cards).length }));

export async function getPractice() {
  const { categories, questions, decisions, all } = await loadCards();
  return {
    counts: countsOf(all),
    rounds: roundsOf(all),
    categories: categories.map(({ id, name }) => ({ id, name, counts: countsOf(questions.filter(({ categoryId }) => categoryId === id)) })),
    decisions: countsOf(decisions),
  };
}

/** The same, for the questions in one category */
export async function getCategoryPractice(id: string) {
  const { categories, questions } = await loadCards();
  const index = categories.findIndex((category) => category.id === id);
  if (index < 0) return;
  const own = questions.filter(({ categoryId }) => categoryId === id);
  const { name, topics } = categories[index];
  return {
    category: { id, name },
    counts: countsOf(own),
    // Decisions aren't in a category
    rounds: roundsOf(own).filter((round) => round.id !== "decisions"),
    topics: topics.map(({ id, name, counts }) => ({ id, name, counts })),
    ...beside(categories, index),
  };
}

/** only: one topic, category or log entry to keep to */
export async function getRound(round: string, only: { topic?: string; category?: string; entry?: string }) {
  if (!isRound(round)) return;
  const { categories, all } = await loadCards();
  const category = categories.find(({ id }) => id === only.category);
  const topic = categories.flatMap(({ topics }) => topics).find(({ id }) => id === only.topic);
  const entry = all.find(({ kind, id }) => kind === "entry" && id === only.entry);
  const asked = [
    { wanted: only.topic, found: topic, cards: () => all.filter(({ kind, from }) => kind === "question" && from.id === only.topic) },
    { wanted: only.category, found: category, cards: () => all.filter(({ categoryId }) => categoryId === only.category) },
    { wanted: only.entry, found: entry && entry.from, cards: () => [entry!] },
  ].find(({ wanted }) => wanted);
  if (asked && !asked.found) return;
  return { round, about: asked?.found?.name, categoryId: category?.id ?? topic?.categoryId, cards: cardsFor(round, asked ? asked.cards() : all) };
}
