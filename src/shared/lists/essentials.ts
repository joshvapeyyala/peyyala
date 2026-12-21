// The list of essentials every plan starts with: what every app should have,
// whatever it does. The ids stay the same, so a plan's answers find them again
// after "Go back to the starting list".
export type StartingEssential = { id: string; area: string; name: string; why: string | null; example: string | null; level: "launch" | "later" };

export const STARTING_ESSENTIALS: StartingEssential[] = [
  { id: "37aa222c-6e80-4d4e-9166-3d34e390d21a", area: "Code quality", name: "Lint and format", why: "Catches mistakes and keeps the code looking the same", example: "e.g. Biome, runs before each commit", level: "launch" },
  { id: "abf90c0d-3a99-48f0-a3bb-6e58aa4cef29", area: "Code quality", name: "Strict types", why: "Finds bugs before the code runs", example: "e.g. TypeScript with strict on", level: "launch" },
  { id: "d656ea7e-b4dd-4efb-aeae-ea59a7891a72", area: "Code quality", name: "Tests", why: "Proves the important parts still work after a change", example: "e.g. Vitest for the logic", level: "later" },
  { id: "8014c5ff-2821-4f8d-9c3e-846f2325bcf0", area: "Code quality", name: "Browser tests with Playwright", why: "Clicks through the app like a person would, so a broken page is caught before anyone sees it", example: "e.g. sign in, add something, delete it and undo", level: "later" },
  { id: "e3df27ca-96c6-4800-a12f-e05670c6bac1", area: "Code quality", name: "Same response from every API", why: "The app reads every answer the same way, and a request_id leads you to its line in the logs", example: "e.g. hasError, error, data and request_id, built by one helper", level: "launch" },
  { id: "3d565ee3-94c6-43d6-8e6b-e4da6da40806", area: "Security", name: "Rate limiting", why: "Stops someone flooding the API or guessing passwords", example: "e.g. 10 sign-in tries a minute per IP", level: "launch" },
  { id: "8a138eae-bf6f-4426-a7b8-0057802f15fd", area: "Security", name: "Input validation", why: "Rejects bad or harmful data before it’s used", example: "e.g. a zod schema on every API", level: "launch" },
  { id: "58c1a323-72fc-4861-b5ef-1d5784bd1190", area: "Security", name: "Sign-in and permissions", why: "Only the right people can see and change things", example: "e.g. Better Auth, admin-only routes", level: "launch" },
  { id: "c01a1311-1fd0-4166-a70e-c216df580ea6", area: "Security", name: "Security headers", why: "Blocks common attacks in the browser", example: "e.g. CSP and HSTS", level: "launch" },
  { id: "be03e56a-8238-40b5-80ab-e107cd99328e", area: "Security", name: "Secrets kept out of the code", why: "Keys can’t leak through git", example: "e.g. .env never committed, set on the server", level: "launch" },
  { id: "450a1bf3-3552-4678-9f56-6193dff999ba", area: "Speed", name: "Caching", why: "Repeat requests come back fast and cost less", example: "e.g. cache GET answers for 60 seconds", level: "later" },
  { id: "c96f9f09-1f6d-4f70-9150-e0879e67e923", area: "Speed", name: "Database indexes", why: "Queries stay fast as the data grows", example: "e.g. index on user_id and created_at", level: "launch" },
  { id: "f90c4913-c254-4fc8-bc71-1da5ad3eb6cb", area: "Speed", name: "Pagination", why: "Long lists don’t load everything at once", example: "e.g. 50 a page", level: "later" },
  { id: "ddb293db-35a2-4c04-bc3f-ffd46a101583", area: "Speed", name: "Optimised images", why: "Pages load fast on phones", example: "e.g. next/image, WebP", level: "later" },
  { id: "442bb1a0-a086-41ce-bf9e-5e28df9e51d9", area: "Reliability", name: "Error tracking", why: "You hear about crashes before people tell you", example: "e.g. Sentry", level: "launch" },
  { id: "cab44576-174e-47d1-ab76-3b858b127931", area: "Reliability", name: "Logging", why: "You can see what happened when something goes wrong", example: "e.g. one log line per request", level: "later" },
  { id: "f093ec20-b980-421d-932f-b868bb7673e6", area: "Reliability", name: "Backups", why: "Data can be brought back after a mistake", example: "e.g. a database backup every night, kept 7 days", level: "launch" },
  { id: "1daa3765-c59d-404e-91a1-b8b10a7a11e4", area: "Reliability", name: "Health check", why: "Something tells you when the site is down", example: "e.g. /api/health checked every minute", level: "later" },
  { id: "b592ea41-1217-4955-a067-5bb9ab64f201", area: "Shipping", name: "Checks before merge", why: "Broken code never reaches the live site", example: "e.g. lint, types and tests on every pull request", level: "later" },
  { id: "09f82fef-c812-4b22-9cae-3487d4247bb5", area: "Shipping", name: "Database migrations", why: "Changes to the database are tracked and repeatable", example: "e.g. drizzle-kit migrations", level: "launch" },
  { id: "ce7a8297-a0c7-4617-8b18-78c837597848", area: "Shipping", name: "Separate test and live", why: "Trying things out never touches real data", example: "e.g. its own database for testing", level: "launch" },
];
