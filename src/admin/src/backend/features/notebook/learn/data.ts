// What the Learn pages show: categories, their topics and the questions on them
import "server-only";
import { learnCategories, learnQuestions, learnTopics, logEntries, todos } from "@peyyala/db/peyyala/schema/index";
import { and, asc, desc, ne, sql } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/session";
import { today as dayToday } from "@/backend/lib/today";
import { getNote } from "../notes/data";
import { resultOf, stateOf, type Result } from "./rules";

/** Everything once per request, however many parts of the page ask */
export const loadLearn = cache(async () => {
  await requireAdmin();
  const [categoryRows, topicRows, questionRows] = await Promise.all([
    db().select().from(learnCategories).orderBy(asc(learnCategories.position), asc(learnCategories.createdAt)),
    db().select().from(learnTopics).orderBy(asc(learnTopics.position), asc(learnTopics.createdAt)),
    db().select().from(learnQuestions).orderBy(asc(learnQuestions.position), asc(learnQuestions.createdAt)),
  ]);
  const today = dayToday();
  const questions = questionRows.map((question) => ({ ...question, result: resultOf(question, today) }));

  const all = topicRows.map((topic) => {
    const own = questions.filter(({ topicId }) => topicId === topic.id);
    const results = own.map(({ result }) => result);
    return { ...topic, questions: own, state: stateOf(results), counts: countUp(results) };
  });
  const categories = categoryRows.map((category) => {
    const topics = all.filter(({ categoryId }) => categoryId === category.id);
    return { ...category, topics, done: topics.filter(({ state }) => state === "done").length };
  });
  // In the order you read them: category by category
  return { categories, topics: categories.flatMap(({ topics }) => topics), counts: countUp(questions.map(({ result }) => result)) };
});

export function countUp(results: Result[]) {
  const count = (wanted: Result) => results.filter((result) => result === wanted).length;
  return { all: results.length, knew: count("knew"), due: count("due"), miss: count("miss"), new: count("new") };
}

/** The ones beside an item in its list */
export const beside = <T>(list: T[], index: number) => ({ previous: list[index - 1], next: list[index + 1] });

const choicesOf = (categories: { id: string; name: string }[]) => categories.map(({ id, name }) => ({ id, name }));

export async function getTopics() {
  const { categories, topics, counts } = await loadLearn();
  return { categories, topicCount: topics.length, questions: counts, choices: choicesOf(categories) };
}

export async function getCategory(id: string) {
  const { categories } = await loadLearn();
  const index = categories.findIndex((category) => category.id === id);
  if (index < 0) return;
  return { category: categories[index], choices: choicesOf(categories), ...beside(categories, index) };
}

export async function getTopic(id: string) {
  const { categories, topics } = await loadLearn();
  const index = topics.findIndex((topic) => topic.id === id);
  if (index < 0) return;
  const topic = topics[index];
  const [note, openTodos, entries] = await Promise.all([
    getNote(`topic/${id}`),
    db()
      .select({ id: todos.id, no: todos.no, title: todos.title })
      .from(todos)
      .where(and(ne(todos.state, "done"), sql`${todos.topics} ? ${id}::text`))
      .orderBy(asc(todos.no)),
    db()
      .select({ id: logEntries.id, day: logEntries.day, title: logEntries.title })
      .from(logEntries)
      .where(sql`${logEntries.topics} ? ${id}::text`)
      .orderBy(desc(logEntries.day)),
  ]);
  return {
    topic,
    category: categories.find((category) => category.id === topic.categoryId)!,
    note,
    related: topics.filter((other) => topic.related.includes(other.id)),
    cameUp: { todos: openTodos, entries },
    choices: {
      categories: choicesOf(categories),
      related: categories
        .map(({ name, topics: own }) => ({ name, options: choicesOf(own.filter((other) => other.id !== id)) }))
        .filter(({ options }) => options.length),
    },
    ...beside(topics, index),
  };
}

/** How many, for the side list and the Sections page */
export async function getLearnCounts() {
  const { categories, topics, counts } = await loadLearn();
  return { topics: topics.length, questions: counts, categories: categories.map(({ id, name, topics: own }) => ({ id, name, topics: own.length, questions: own.reduce((sum, topic) => sum + topic.counts.all, 0) })) };
}
