"use server";

import { success } from "@peyyala/api/response";
import { notes } from "@peyyala/db/peyyala/schema/index";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { runAction } from "@/backend/lib/action";
import { db } from "@/backend/lib/db";
import { LONG } from "@/backend/lib/inputs";

const noteInput = z.object({
  key: z.string().regex(/^(focus|goal|work|learn|(todo|log|topic|product)\/[0-9a-f-]{36}|product\/[0-9a-f-]{36}\/(topic|workflow|service)\/[a-z0-9-]{1,80}|product\/[0-9a-f-]{36}\/question\/[a-z0-9-]{1,80}\/[a-z0-9-]{1,80})$/, "There's no note with that name"),
  body: z.string().trim().max(LONG, `Keep it under ${LONG} characters`),
});

/** Saves a note. An empty one is deleted. */
export async function saveNote(input: z.input<typeof noteInput>) {
  return runAction(noteInput, input, async ({ key, body }) => {
    if (body) await db().insert(notes).values({ key, body }).onConflictDoUpdate({ target: notes.key, set: { body, updatedAt: new Date() } });
    else await db().delete(notes).where(eq(notes.key, key));
    return success({ key }, "Note saved");
  });
}
