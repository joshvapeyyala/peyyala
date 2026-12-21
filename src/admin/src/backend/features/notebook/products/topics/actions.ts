"use server";

// Saves for a product's topics, and the sections and questions on each. To add something, leave out its id. To change it, send
// its id and only what changed.
import { randomUUID } from "node:crypto";
import { failure, success } from "@peyyala/api/response";
import { notes } from "@peyyala/db/peyyala/schema/index";
import { eq, like, or } from "drizzle-orm";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { db } from "@/backend/lib/db";
import { id as rowId, LONG, textOrNothing, title } from "@/backend/lib/inputs";
import { today } from "@/backend/lib/today";
import { changeGuide, inItem, put, shortId, take, type Saved } from "../guide";
import type { FullGuide } from "../rules";

const id = shortId;
const product = rowId;
const topic = id;

const inTopic = (guide: FullGuide, id: string, change: (topic: FullGuide["topics"][number]) => Saved) => inItem(guide.topics, id, "Topic", change);

const inProduct = z.object({ product, id });

const topicInput = z.object({ product, id: id.optional(), name: title.optional(), oneLine: textOrNothing(160).optional(), categoryId: id.optional() });

export async function saveProductTopic(input: z.input<typeof topicInput>) {
  return runAction(topicInput, input, ({ product, id, name, oneLine, categoryId }) =>
    changeGuide(product, ({ categories, topics }) => {
      if (!id && !name) return failure(400, "Give it a name", { field: "name" });
      if ((!id || categoryId) && !categories.some((category) => category.id === categoryId)) return failure(400, "Pick a category", { field: "categoryId" });
      return put(topics, id, { name, oneLine, categoryId }, () => ({ id: randomUUID(), name: name!, oneLine: null, categoryId: categoryId!, sections: [], questions: [] }), "Topic");
    }),
  );
}

/** Deletes a topic, with its sections, questions and your notes on it. Workflows keep going without it. */
export async function deleteProductTopic(input: z.input<typeof inProduct>) {
  return runAction(inProduct, input, async ({ product, id }) => {
    const deleted = await changeGuide(product, ({ topics, workflows }) => {
      // Workflows it explains stop pointing at it
      for (const workflow of workflows) workflow.topics = workflow.topics.filter((topic) => topic !== id);
      return take(topics, id, "Topic");
    });
    if (!deleted.hasError) await db().delete(notes).where(or(eq(notes.key, `product/${product}/topic/${id}`), like(notes.key, `product/${product}/question/${id}/%`)));
    return deleted;
  });
}

const sectionInput = z.object({
  product,
  topic,
  id: id.optional(),
  title: title.optional(),
  look: z.enum(["words", "steps", "list", "terms"]).optional(),
  text: z.string().trim().max(LONG, `Keep it under ${LONG} characters`).optional(),
});

export async function saveProductSection(input: z.input<typeof sectionInput>) {
  return runAction(sectionInput, input, ({ product, topic, id, title, look, text }) =>
    changeGuide(product, (guide) =>
      inTopic(guide, topic, ({ sections }) => {
        if (!id && !title) return failure(400, "Give it a name", { field: "title" });
        return put(sections, id, { title, look, text }, () => ({ id: randomUUID(), title: title!, look: "words" as const, text: "" }), "Section");
      }),
    ),
  );
}

const onTopic = inProduct.extend({ topic });

export async function deleteProductSection(input: z.input<typeof onTopic>) {
  return runAction(onTopic, input, ({ product, topic, id }) => changeGuide(product, (guide) => inTopic(guide, topic, ({ sections }) => take(sections, id, "Section"))));
}

const questionInput = z.object({
  product,
  topic,
  id: id.optional(),
  asker: id.optional(),
  question: z.string().trim().min(1, "Write the question").max(200, "Keep it under 200 characters").optional(),
  answer: textOrNothing(LONG).optional(),
  /** Another topic to move it to */
  moveTo: id.optional(),
});

/** Where your notes on a question are kept */
const noteKey = (product: string, topic: string, id: string) => `product/${product}/question/${topic}/${id}`;

/** Adds a question to a topic, or changes one. With moveTo, it goes to that topic, under a new id if
 *  its own is taken there; the answer gives the id it has now. */
export async function saveProductQuestion(input: z.input<typeof questionInput>) {
  return runAction(questionInput, input, async ({ product, topic, id, asker, question, answer, moveTo }) => {
    const result = await changeGuide(product, (guide) =>
      inTopic(guide, topic, ({ questions }) => {
        if (!id && !question) return failure(400, "Write the question", { field: "question" });
        if ((!id || asker) && !guide.askers.some((other) => other.id === asker)) return failure(400, "Pick who asks it", { field: "asker" });
        const target = moveTo && moveTo !== topic ? guide.topics.find((other) => other.id === moveTo) : undefined;
        if (moveTo && moveTo !== topic && !target) return failure(400, "Pick a topic", { field: "moveTo" });
        const saved = put(questions, id, { asker, question, answer }, () => ({ id: randomUUID(), asker: asker!, question: question!, answer: null, knew: null, answeredOn: null }), "Question");
        if (saved.hasError || !target) return saved;
        const [moved] = questions.splice(questions.findIndex((other) => other.id === saved.data.id), 1);
        if (target.questions.some((other) => other.id === moved.id)) moved.id = randomUUID();
        target.questions.push(moved);
        return { ...saved, data: { id: moved.id } };
      }),
    );
    // Your notes on it go with it
    if (!result.hasError && id && moveTo && moveTo !== topic) await db().update(notes).set({ key: noteKey(product, moveTo, result.data.id) }).where(eq(notes.key, noteKey(product, topic, id)));
    return result;
  });
}

export async function deleteProductQuestion(input: z.input<typeof onTopic>) {
  return runAction(onTopic, input, async ({ product, topic, id }) => {
    const deleted = await changeGuide(product, (guide) => inTopic(guide, topic, ({ questions }) => take(questions, id, "Question")));
    if (!deleted.hasError) await db().delete(notes).where(eq(notes.key, noteKey(product, topic, id)));
    return deleted;
  });
}

const answerInput = onTopic.extend({ knew: z.boolean() });

/** Whether you knew a question, today */
export async function recordProductAnswer(input: z.input<typeof answerInput>) {
  return runAction(answerInput, input, ({ product, topic, id, knew }) =>
    changeGuide(product, (guide) =>
      inTopic(guide, topic, ({ questions }) => {
        const question = questions.find((other) => other.id === id);
        if (!question) return failure(404, "Question not found");
        Object.assign(question, { knew, answeredOn: today() });
        return success({ id }, "Answer saved");
      }),
    ),
  );
}
