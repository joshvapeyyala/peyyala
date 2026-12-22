// What Home shows: your day, from Work, Plan, Products and Learn. It only reads.
import "server-only";
import { requireAdmin } from "@/backend/lib/session";
import { today as dayToday } from "@/backend/lib/today";
import { loadCards } from "../learn/practice";
import { getPlanStarts } from "../plans/data";
import { getProducts } from "../products/data";
import { getWorkDay } from "../work/data";

/** Another question each day, from the ones you can't answer yet */
async function questionOfTheDay() {
  const { questions } = await loadCards();
  const answered = questions.filter(({ answer }) => answer);
  const toLearn = answered.filter(({ result }) => result !== "knew");
  const from = toLearn.length ? toLearn : answered;
  const dayNumber = Date.parse(dayToday()) / 86_400_000;
  return { question: from[dayNumber % from.length], knew: questions.filter(({ result }) => result === "knew").length, all: questions.length };
}

export async function getHome() {
  await requireAdmin();
  const [work, plans, products, learn] = await Promise.all([getWorkDay(), getPlanStarts(), getProducts(), questionOfTheDay()]);
  return {
    now: Date.now(),
    ...work,
    plans,
    products: products.map(({ slug, name, emoji, status, checks }) => ({ slug, name, emoji, status, checks: checks.length })),
    learn,
  };
}
