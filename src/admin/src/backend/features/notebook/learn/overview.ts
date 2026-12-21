// What Learn's first page shows: how far you've got, and what to do next
import "server-only";
import { todos } from "@peyyala/db/peyyala/schema/index";
import { asc, ne } from "drizzle-orm";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/session";
import { getNote } from "../notes/data";
import { loadLearn } from "./data";
import { countsOf, loadCards } from "./practice";
import { cardsFor, type TopicState } from "./rules";

/** Which topics to read next, in this order. Ones you can answer, or with no questions, aren't. */
const READ_NEXT: TopicState[] = ["miss", "new", "part"];
const SHOWN = { readNext: 4, forTodos: 5, recent: 5 };

export async function getLearnOverview() {
  await requireAdmin();
  const [{ topics }, { categories, questions, decisions, all }, openTodos, goal, note] = await Promise.all([
    loadLearn(),
    loadCards(),
    db().select({ id: todos.id, no: todos.no, title: todos.title, topics: todos.topics }).from(todos).where(ne(todos.state, "done")).orderBy(asc(todos.no)),
    getNote("goal"),
    getNote("learn"),
  ]);
  const inState = (state: TopicState) => topics.filter((topic) => topic.state === state);

  return {
    goal,
    note,
    topics: { all: topics.length, done: inState("done").length, fresh: inState("new").length },
    questions: countsOf(questions),
    decisions: countsOf(decisions),
    today: cardsFor("today", all).length,
    readNext: READ_NEXT.flatMap(inState).slice(0, SHOWN.readNext),
    forTodos: topics
      .map((topic) => ({ topic, todos: openTodos.filter((todo) => todo.topics.includes(topic.id)) }))
      .filter((line) => line.todos.length)
      .slice(0, SHOWN.forTodos),
    categories: categories.map(({ id, name }) => ({ id, name, counts: countsOf(questions.filter(({ categoryId }) => categoryId === id)) })),
    recent: all
      .flatMap((card) => (card.answeredOn ? [{ ...card, answeredOn: card.answeredOn }] : []))
      .sort((a, b) => b.answeredOn.localeCompare(a.answeredOn))
      .slice(0, SHOWN.recent),
  };
}
