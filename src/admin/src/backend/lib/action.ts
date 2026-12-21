// Every save goes through here: it checks it's you, checks what was sent,
// answers in the response structure, and has the pages read again.
//
//   export const deleteTodo = async (input: { id: string }) =>
//     runAction(idOnly, input, async ({ id }) => success({ id }, "To-do deleted"));
import "server-only";
import { crashed, failure, type ApiResult } from "@peyyala/api/response";
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { getAdmin } from "./session";

/** Postgres: a row points at another that isn't there */
const MISSING_ROW = "23503";

export async function runAction<Schema extends z.ZodType, T extends object>(
  schema: Schema,
  input: z.input<Schema>,
  save: (input: z.output<Schema>) => Promise<ApiResult<T>>,
): Promise<ApiResult<T>> {
  try {
    if (!(await getAdmin())) return failure(401, "Please sign in");
    const checked = schema.safeParse(input);
    if (!checked.success) {
      const [{ message, path }] = checked.error.issues;
      return failure(400, message, { field: path.join(".") });
    }
    const result = await save(checked.data);
    // Every page: one save can show up on many (counts, lists, the overview)
    if (!result.hasError) revalidatePath("/", "layout");
    return result;
  } catch (error) {
    if (error instanceof Error && (error.cause as { code?: string } | undefined)?.code === MISSING_ROW) {
      return failure(400, "Something you picked isn't there any more. Reload the page.");
    }
    return crashed(error);
  }
}
