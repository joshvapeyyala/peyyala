// Each plan's answers to the starting essentials (@peyyala/lists/essentials)
import type { PlanEssential } from "../schema/notebook";

export const planEssentials: Record<string, PlanEssential[]> = {
  notebook: [],
  admin: [
    { id: "37aa222c-6e80-4d4e-9166-3d34e390d21a", answer: "planned", how: "ESLint runs on every push today. Still to do: Biome for formatting, the import rules, and running both before each commit", dep: "de2kwn5g", note: null, todo: null },
    { id: "abf90c0d-3a99-48f0-a3bb-6e58aa4cef29", answer: "done", how: "TypeScript with strict on", dep: "d9ydpeqf", note: null, todo: null },
    { id: "d656ea7e-b4dd-4efb-aeae-ea59a7891a72", answer: "planned", how: "Vitest for the logic, like which questions are due and what a delete takes with it", dep: "nbdep20", note: null, todo: null },
    { id: "3d565ee3-94c6-43d6-8e6b-e4da6da40806", answer: "planned", how: "better-auth has its own limit on sign-in tries. Caddy, as it's installed on the server, can't limit them", dep: "d2jmj3r5", note: null, todo: null },
    { id: "8a138eae-bf6f-4426-a7b8-0057802f15fd", answer: "planned", how: "A zod schema on every API and server action. What each one accepts is written in APIs", dep: "dhyt6za7", note: null, todo: null },
    { id: "58c1a323-72fc-4861-b5ef-1d5784bd1190", answer: "planned", how: "Google sign-in with better-auth; only ADMIN_EMAIL gets in. Every page and every action checks it's you", dep: "d2jmj3r5", note: null, todo: null },
    { id: "c01a1311-1fd0-4166-a70e-c216df580ea6", answer: "planned", how: "peyyala.com already sends HSTS and a basic CSP from next.config.ts. The admin gets its own, stricter", dep: null, note: null, todo: null },
    { id: "be03e56a-8238-40b5-80ab-e107cd99328e", answer: "done", how: ".env.local on the laptop and .env on the server; .env.example has the names only", dep: null, note: null, todo: null },
    { id: "450a1bf3-3552-4678-9f56-6193dff999ba", answer: "no", how: "One admin and a handful of visits a day: nothing worth caching", dep: null, note: null, todo: null },
    { id: "c96f9f09-1f6d-4f70-9150-e0879e67e923", answer: "planned", how: "Marked on the columns in Tables. They're made together with the tables", dep: null, note: null, todo: null },
    { id: "f90c4913-c254-4fc8-bc71-1da5ad3eb6cb", answer: "no", how: "Every list is short: a few hundred rows at most, all yours", dep: null, note: null, todo: null },
    { id: "cab44576-174e-47d1-ab76-3b858b127931", answer: "planned", how: "PM2 keeps the logs, one line per request", dep: "dmamqsri", note: null, todo: null },
    { id: "f093ec20-b980-421d-932f-b868bb7673e6", answer: "planned", how: "A copy of the database every night at 02:30 to Amazon S3, kept 30 days. The script is written; it starts when the admin has its live database", dep: "dgtea6xh", note: "The Back up the database job. Try bringing a copy back once, before relying on it", todo: null },
    { id: "1daa3765-c59d-404e-91a1-b8b10a7a11e4", answer: "planned", how: "peyyala.com has /api/health and each deploy checks it. The admin gets its own", dep: null, note: null, todo: null },
    { id: "b592ea41-1217-4955-a067-5bb9ab64f201", answer: "done", how: "GitHub Actions checks lint and types on every push to main, before it deploys. Tests join when they're written", dep: "nbdep16", note: null, todo: null },
    { id: "09f82fef-c812-4b22-9cae-3487d4247bb5", answer: "planned", how: "drizzle-kit migrations, which already work on your computer. deploy.sh still has to run them, after saving a copy of the database", dep: "dqyce9sj", note: null, todo: null },
    { id: "e3df27ca-96c6-4800-a12f-e05670c6bac1", answer: "planned", how: "One helper, src/shared/api/response.ts, builds every answer. Nobody writes one by hand", dep: null, note: "Success:\n{ \"hasError\": false, \"error\": { \"error_code\": 200, \"error_type\": \"S\", \"message\": \"Success\" }, \"data\": { \"id\": 12 }, \"request_id\": \"a1b2c3d4\" }\n\nError:\n{ \"hasError\": true, \"error\": { \"error_code\": 404, \"error_type\": \"E\", \"message\": \"Application not found\" }, \"data\": {}, \"request_id\": \"c07d5e18\" }\n\n- error_code is the real HTTP status (200, 201, 400, 404, 500…). A server action has no HTTP status, so it gives the one a route would.\n- error_type is \"S\" for success, \"E\" for error.\n- data is only for success. On an error it is always {}.\n- Extra error details go inside error, not in data. Example: field, the input that's wrong.\n- A 500 only says \"Internal Server Error\". The real error is logged with the request_id.\n- request_id is a new random 8-character id for each response.\n- Every API, with no exceptions: our auth route wraps better-auth's answers too. Coming back from Google is a page redirect, so it has no answer to shape.", todo: null },
    { id: "8014c5ff-2821-4f8d-9c3e-846f2325bcf0", answer: "planned", how: "Start with one test for sign-in, then add them slowly, one page after another", dep: "nbdep21", note: null, todo: null },
    { id: "ce7a8297-a0c7-4617-8b18-78c837597848", answer: "planned", how: "Your computer already has its own database, in Docker. The live one comes with the new server", dep: "d29pwyzy", note: null, todo: null },
  ],
};
