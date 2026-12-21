// Each plan's jobs, from the design (pnpm db:sample plans). The Notebook plan
// has the ones that touch its own tables, and only those tables.
import type { PlanJob } from "../schema";
import { planTables } from "./plan-tables";

const jobs: PlanJob[] = [
  {
    id: "j8xus6nz",
    name: "Clear expired sessions",
    trigger: "schedule",
    when: "Every night at 02:00",
    does: "Deletes sessions and sign-in checks that have expired, so the tables don't grow forever",
    reads: [],
    writes: [
      "session",
      "verification",
    ],
    ifFails: "Runs again the next night. An expired session can't be used anyway, so a day late does no harm",
    note: "Its code is in src/admin/src/backend/jobs. A timer on the server starts it",
    live: false,
  },
  {
    id: "jq9527jr",
    name: "Back up the database",
    trigger: "schedule",
    when: "Every night at 02:30",
    does: "Copies the whole database to Amazon S3 and keeps each copy for 30 days. Use it to get back something deleted or changed by mistake",
    reads: [
      "todos",
      "log_entries",
      "learn_categories",
      "learn_topics",
      "learn_questions",
      "products",
      "plans",
      "essentials",
      "notes",
      "user",
      "session",
      "account",
      "verification",
    ],
    writes: [],
    ifFails: "healthchecks.io emails you, also if a night is missed. The next night tries again",
    note: "Runs on the server, outside the app: scripts/server/c7-backups.sh. It signs in with the admin's DATABASE_URL, so the admin's database user must be able to read every table. The deploy will also save a copy before each migration",
    live: false,
  },
  {
    id: "nbjob2",
    name: "Snapshot the whole server",
    trigger: "schedule",
    when: "Every day at 03:30",
    does: "Lightsail copies the server as it is (code, database and settings) and keeps the last 7. Use it if the server itself breaks",
    reads: [],
    writes: [],
    ifFails: "The nightly database copy in Amazon S3 is separate, so the data is still safe",
    note: "Turned on in Lightsail when the new server is made. There's no code for it",
    live: false,
  },
];

/** A plan's jobs, naming only the tables that plan has. A job about none of them is left out. */
function jobsFor(slug: string) {
  const has = (name: string) => planTables[slug].tables.some((table) => table.name === name);
  const named = (job: PlanJob) => [...job.reads, ...job.writes];
  return jobs.filter((job) => !named(job).length || named(job).some(has)).map((job) => ({ ...job, reads: job.reads.filter(has), writes: job.writes.filter(has) }));
}

export const planJobs: Record<string, PlanJob[]> = { notebook: jobsFor("notebook"), admin: jobsFor("admin") };
