// The site no longer has a database, so there are never migrations to run.
// Kept only because the server's copy of deploy.sh still calls
// "pnpm db:migrate --pending" (expects a number) and "pnpm db:migrate" until
// the first deploy of this version replaces it. Delete this file and the
// db:migrate script in package.json after that deploy.
if (process.argv.includes("--pending")) console.log(0);
