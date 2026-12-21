// The admin's connection to the database. Opened when first used.
import "server-only";
import { connect } from "@peyyala/db/client";
import { env } from "./env";

export const db = () => connect(env.databaseUrl()).db;
