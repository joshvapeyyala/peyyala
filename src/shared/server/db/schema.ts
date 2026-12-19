// Every table. Described in docs/plans/admin/02-data.md (the inbox) and
// docs/plans/backend/01-database.md (the rest). Column names are camelCase
// here and snake_case in the database (casing: "snake_case").
// Sign-in tables come with better-auth in Step 2.
import { sql } from "drizzle-orm";
import { bigserial, boolean, date, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { DELIVERY, DEVICES, FOLDERS, STATUSES, TOPICS, VIA, idsOf } from "../../lists/choices";

// Allowed values, from the shared choice lists
export const viaEnum = pgEnum("via", idsOf(VIA));
export const topicEnum = pgEnum("topic", idsOf(TOPICS));
export const statusEnum = pgEnum("status", idsOf(STATUSES));
export const folderEnum = pgEnum("folder", idsOf(FOLDERS));
export const deliveryEnum = pgEnum("delivery", idsOf(DELIVERY));
export const deviceEnum = pgEnum("device", idsOf(DEVICES));

const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();

/** Site settings saved by the admin. The keys are listed in shared/server/settings.ts. */
export const settings = pgTable("settings", {
  key: text().primaryKey(),
  value: jsonb().notNull(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/** One row per person (email address); groups their conversations */
export const contacts = pgTable("contacts", {
  id: uuid().primaryKey().defaultRandom(),
  /** Lower-cased */
  email: text().notNull().unique(),
  /** The latest name they used */
  name: text().notNull(),
  /** Avatar colour in the admin */
  color: text().notNull(),
  createdAt: createdAt(),
});

/** One row per thread (one subject). A contact has many. */
export const conversations = pgTable(
  "conversations",
  {
    id: uuid().primaryKey().defaultRandom(),
    via: viaEnum().notNull(),
    contactId: uuid()
      .notNull()
      .references(() => contacts.id, { onDelete: "cascade" }),
    /** Without "Re:" */
    subject: text().notNull(),
    /** From the form's "What do you need?"; null for emails */
    topic: topicEnum(),
    status: statusEnum().notNull().default("new"),
    folder: folderEnum().notNull().default("inbox"),
    starred: boolean().notNull().default(false),
    unread: boolean().notNull().default(true),
    /** Private notes */
    note: text().notNull().default(""),
    // Only the contact form sends these
    location: text(),
    timeZone: text(),
    source: text(),
    device: text(),
    template: text(),
    page: text(),
    timeline: text(),
    /** Emails only: minutes from UTC, from the Date header */
    utcOffset: integer(),
    createdAt: createdAt(),
    lastMessageAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index().on(table.folder, table.lastMessageAt.desc()), index().on(table.contactId)],
);

export const messages = pgTable(
  "messages",
  {
    id: uuid().primaryKey().defaultRandom(),
    conversationId: uuid()
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    fromMe: boolean().notNull(),
    via: viaEnum().notNull(),
    bodyText: text().notNull(),
    /** Quoted text of an email, folded away */
    quotedText: text(),
    /** Ours or theirs, for threading. Form messages have none. */
    messageId: text(),
    inReplyTo: text(),
    /** The raw received email in the mail bucket */
    s3Key: text(),
    /** My messages only */
    delivery: deliveryEnum(),
    /** Why it bounced */
    deliveryNote: text(),
    createdAt: createdAt(),
  },
  (table) => [
    index().on(table.conversationId, table.createdAt),
    // The same email processed twice is saved once
    uniqueIndex().on(table.messageId).where(sql`${table.messageId} is not null`),
  ],
);

export const attachments = pgTable(
  "attachments",
  {
    id: uuid().primaryKey().defaultRandom(),
    messageId: uuid()
      .notNull()
      .references(() => messages.id, { onDelete: "cascade" }),
    fileName: text().notNull(),
    contentType: text().notNull(),
    sizeBytes: integer().notNull(),
    /** Downloaded through a short signed link */
    s3Key: text().notNull(),
  },
  (table) => [index().on(table.messageId)],
);

/** "Report spam": mail from these goes to Spam */
export const blockedSenders = pgTable("blocked_senders", {
  /** Lower-cased */
  email: text().primaryKey(),
  createdAt: createdAt(),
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
