// Columns several tables have
import { timestamp } from "drizzle-orm/pg-core";

const time = () => timestamp({ withTimezone: true });

export const createdAt = () => time().notNull().defaultNow();
export const updatedAt = () => time().notNull().defaultNow();
