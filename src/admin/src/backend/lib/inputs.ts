// Checks that more than one save needs. An empty box is saved as nothing (null).
import { z } from "zod";

const nothing = z.literal("").transform(() => null);

export const id = z.uuid("Reload the page and try again");
export const idOnly = z.object({ id });
export const idOrNothing = id.or(nothing).nullable();

const day = z.iso.date("Pick a real date");
export const requiredDay = day;
export const dayOrNothing = nothing.or(day).nullable();

const upTo = (max: number) => z.string().trim().max(max, `Keep it under ${max} characters`);
export const title = upTo(120).min(1, "Give it a name");
export const textOrNothing = (max: number) =>
  upTo(max)
    .transform((text) => text || null)
    .nullable();

/** Ids picked from a list, each once */
export const picked = z
  .array(id)
  .max(100)
  .transform((ids) => [...new Set(ids)]);

/** Longest thing you can write in one part of a page */
export const LONG = 10_000;
