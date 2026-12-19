import "server-only";
import { settings } from "@peyyala/db/peyyala/schema/site";
import { db } from "./db";

/** Reads one row, which needs both the database and its tables to be there */
export async function databaseAnswers() {
  try {
    await db().select({ key: settings.key }).from(settings).limit(1);
    return true;
  } catch (error) {
    console.error("Health check:", error);
    return false;
  }
}
