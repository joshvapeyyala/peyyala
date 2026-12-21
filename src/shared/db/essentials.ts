// The starting list of essentials, put in when there are none
import { STARTING_ESSENTIALS } from "@peyyala/lists/essentials";

export { STARTING_ESSENTIALS };
import { essentials } from "./peyyala/schema";
import type { runDbScript } from "./script";

type Db = Parameters<Parameters<typeof runDbScript>[1]>[0]["db"];

/** True if it added them */
export async function startEssentials(db: Db) {
  if (await db.$count(essentials)) return false;
  await db.insert(essentials).values(STARTING_ESSENTIALS.map((row, i) => ({ ...row, position: i + 1 })));
  return true;
}
