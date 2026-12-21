// What the first page shows. Later: what needs you, from every feature.
import "server-only";
import { requireAdmin } from "@/backend/lib/session";

export async function getLauncher() {
  const { name } = await requireAdmin();
  return { firstName: name.split(" ")[0] };
}
