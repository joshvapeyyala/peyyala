// The site itself: its settings, the contact form's limits, and visits.
// Described in docs/plans/backend/01-database.md.
import { bigserial, date, index, integer, jsonb, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { DEVICES, idsOf } from "@peyyala/lists/choices";
import { createdAt, updatedAt } from "../columns";

export const deviceEnum = pgEnum("device", idsOf(DEVICES));

/** Site settings saved by the admin. The keys are listed in @peyyala/lists/settings. */
export const settings = pgTable("settings", {
  key: text().primaryKey(),
  value: jsonb().notNull(),
  updatedAt: updatedAt(),
});

/** Contact form tries per visitor. The key is a hash; the IP is never stored. */
export const rateLimits = pgTable("rate_limits", {
  key: text().primaryKey(),
  count: integer().notNull().default(0),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
});

/** One row per page view, counted without cookies (docs/plans/backend/06-visitors.md) */
export const visits = pgTable(
  "visits",
  {
    id: bigserial({ mode: "number" }).primaryKey(),
    day: date().notNull(),
    /** A hash that changes every day; never the IP */
    visitor: text().notNull(),
    path: text().notNull(),
    /** Referrer host or utm_source */
    source: text(),
    country: text(),
    device: deviceEnum().notNull(),
    createdAt: createdAt(),
  },
  (table) => [index().on(table.day, table.visitor)],
);
