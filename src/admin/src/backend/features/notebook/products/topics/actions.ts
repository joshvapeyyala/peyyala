"use server";

// Saves for a product's topics: their categories, the topics, and the sections
// and questions on each. To add something, leave out its id. To change it, send
// its id and only what changed.
import { randomUUID } from "node:crypto";
import { failure, success, type ApiResult } from "@peyyala/api/response";
import { notes, products } from "@peyyala/db/peyyala/schema/index";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { db } from "@/backend/lib/db";
import { id as rowId, LONG, textOrNothing, title } from "@/backend/lib/inputs";
import { today } from "@/backend/lib/today";
import { fullGuide, type FullGuide } from "../rules";

/** Things inside a guide have short ids */
const id = z.string().regex(/^[a-z0-9-]{1,80}$/, "Reload the page and try again");
const product = rowId;
const topic = id;

type Saved = ApiResult<{ id: string }>;

/** Changes a product's guide. Its row is locked meanwhile, so two saves at once
 *  can't undo each other. change() edits the guide it gets. */
const changeGuide = (productId: string, change: (guide: FullGuide) => Saved) =>
  db().transaction(async (tx): Promise<Saved> => {
    const [row] = await tx.select({ guide: products.guide }).from(products).where(eq(products.id, productId)).for("update");
    if (!row) return failure(404, "Product not found");
    const guide = structuredClone(fullGuide(row.guide));
    const result = change(guide);
    if (!result.hasError) await tx.update(products).set({ guide, updatedAt: new Date() }).where(eq(products.id, productId));
    return result;
  });

/** Only what was sent */
const sent = <T extends object>(change: T) => Object.fromEntries(Object.entries(change).filter(([, value]) => value !== undefined)) as Partial<T>;

/** Adds an item to its list, or changes the one with that id */
function put<T extends { id: string }>(list: T[], id: string | undefined, change: Partial<Omit<T, "id">>, fresh: () => T, name: string): Saved {
  if (!id) {
    const item = { ...fresh(), ...sent(change) };
    list.push(item);
    return success({ id: item.id }, `${name} saved`);
  }
  const item = list.find((other) => other.id === id);
  if (!item) return failure(404, `${name} not found`);
  Object.assign(item, sent(change));
  return success({ id }, `${name} saved`);
}

function take(list: { id: string }[], id: string, name: string): Saved {
  const index = list.findIndex((item) => item.id === id);
  if (index < 0) return failure(404, `${name} not found`);
  list.splice(index, 1);
  return success({ id }, `${name} deleted`);
}

const inTopic = (guide: FullGuide, id: string, change: (topic: FullGuide["topics"][number]) => Saved) => {
  const found = guide.topics.find((topic) => topic.id === id);
  return found ? change(found) : failure(404, "Topic not found");
};

const categoryInput = z.object({ product, id: id.optional(), name: title.optional(), hint: textOrNothing(160).optional() });

export async function saveProductCategory(input: z.input<typeof categoryInput>) {
  return runAction(categoryInput, input, ({ product, id, name, hint }) =>
    changeGuide(product, ({ categories }) => {
      if (!id && !name) return failure(400, "Give it a name", { field: "name" });
      if (name && categories.some((other) => other.id !== id && other.name.toLowerCase() === name.toLowerCase())) {
        return failure(409, `There's already a category called ${name}`, { field: "name" });
      }
      return put(categories, id, { name, hint }, () => ({ id: randomUUID(), name: name!, hint: null }), "Category");
    }),
  );
}

const inProduct = z.object({ product, id });

/** Deletes a category with no topics in it */
export async function deleteProductCategory(input: z.input<typeof inProduct>) {
  return runAction(inProduct, input, ({ product, id }) =>
    changeGuide(product, ({ categories, topics }) =>
      topics.some(({ categoryId }) => categoryId === id) ? failure(409, "It still has topics. Move or delete them first.") : take(categories, id, "Category"),
    ),
  );
}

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

/** Deletes a topic, with its sections, questions and your notes on it */
export async function deleteProductTopic(input: z.input<typeof inProduct>) {
  return runAction(inProduct, input, async ({ product, id }) => {
    const deleted = await changeGuide(product, ({ topics }) => take(topics, id, "Topic"));
    if (!deleted.hasError) await db().delete(notes).where(eq(notes.key, `product/${product}/topic/${id}`));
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
  asker: id.or(z.literal("").transform(() => null)).nullish(),
  question: z.string().trim().min(1, "Write the question").max(200, "Keep it under 200 characters").optional(),
  answer: textOrNothing(LONG).optional(),
});

export async function saveProductQuestion(input: z.input<typeof questionInput>) {
  return runAction(questionInput, input, ({ product, topic, id, asker, question, answer }) =>
    changeGuide(product, (guide) =>
      inTopic(guide, topic, ({ questions }) => {
        if (!id && !question) return failure(400, "Write the question", { field: "question" });
        if (asker && !guide.askers.some((other) => other.id === asker)) return failure(400, "Pick who asks it", { field: "asker" });
        return put(questions, id, { asker, question, answer }, () => ({ id: randomUUID(), asker: null, question: question!, answer: null, knew: null, answeredOn: null }), "Question");
      }),
    ),
  );
}

export async function deleteProductQuestion(input: z.input<typeof onTopic>) {
  return runAction(onTopic, input, ({ product, topic, id }) => changeGuide(product, (guide) => inTopic(guide, topic, ({ questions }) => take(questions, id, "Question"))));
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
