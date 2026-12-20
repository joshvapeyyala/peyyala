// My notes on a page, and the Work focus
import "server-only";
import { notes } from "@peyyala/db/peyyala/schema/index";
import { eq } from "drizzle-orm";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/session";

export async function getNote(key: string) {
  await requireAdmin();
  const [note] = await db().select({ body: notes.body }).from(notes).where(eq(notes.key, key));
  return note?.body ?? "";
}
