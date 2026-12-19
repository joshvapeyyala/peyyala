// What the Sections page shows: each section in a few numbers
import "server-only";
import { requireAdmin } from "@/backend/lib/session";
import { sampleSummaries } from "./sample";

export async function getSummaries() {
  await requireAdmin();
  return sampleSummaries;
}
