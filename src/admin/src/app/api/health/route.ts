// Is the admin up, and which commit is live? Its deploy will wait for this.
// Public, so it says nothing more.
import { connection } from "next/server";
import { failure, respond, success } from "@peyyala/api/response";
import { databaseAnswers } from "@/backend/lib/health";
import { env } from "@/backend/lib/env";

export async function GET() {
  // Answered on every request, never prerendered or cached
  await connection();
  return respond((await databaseAnswers()) ? success({ commit: env.buildCommit }) : failure(503, "The database isn't answering"));
}
