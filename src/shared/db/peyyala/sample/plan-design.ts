// Each plan's system design, from the design (pnpm db:sample plans). The design
// drew it for the Notebook, so both plans start with the same one.
import type { PlanArrow, PlanDecision, PlanFlow, PlanPart } from "../schema";

const notebook: { parts: PlanPart[]; arrows: PlanArrow[]; flows: PlanFlow[]; decisions: PlanDecision[] } = {
  parts: [
    {
      id: "nb-you",
      name: "You",
      kind: "user",
      x: 20,
      y: 30,
      does: "The only person who signs in",
      tech: null,
      ifStops: null,
      whenBusy: null,
      dep: null,
    },
    {
      id: "nb-screens",
      name: "Screens",
      kind: "web",
      x: 310,
      y: 30,
      does: "The Notebook: Home, Plan, Products, Learn and Work, in your browser. They show pages and send your changes; they never touch the database",
      tech: "React",
      ifStops: "You can't use the Notebook. The data is safe.",
      whenBusy: null,
      dep: "dykm674h",
    },
    {
      id: "nb-server",
      name: "Admin server",
      kind: "api",
      x: 600,
      y: 30,
      does: "Checks it's you, reads what a page needs, and makes every change with the Notebook's 19 actions",
      tech: "Next.js",
      ifStops: "Pages don't open and nothing saves. The data is safe.",
      whenBusy: null,
      dep: "d69uxlfe",
    },
    {
      id: "nb-db",
      name: "Database",
      kind: "db",
      x: 890,
      y: 30,
      does: "Keeps the Notebook's 9 tables, and your account and sessions",
      tech: "PostgreSQL 18",
      ifStops: "Nothing loads or saves, and sign-in stops too.",
      whenBusy: null,
      dep: "dyhs7726",
    },
    {
      id: "nb-google",
      name: "Google sign-in",
      kind: "ext",
      x: 310,
      y: 230,
      does: "Checks who you are when you sign in",
      tech: null,
      ifStops: "You can't sign in. If you already are, you stay in.",
      whenBusy: null,
      dep: "dxzaesmn",
    },
    {
      id: "nb-s3",
      name: "Amazon S3",
      kind: "store",
      x: 600,
      y: 230,
      does: "Keeps the nightly backups, away from the server",
      tech: null,
      ifStops: "The night's backup fails. The Notebook still works.",
      whenBusy: null,
      dep: "dgtea6xh",
    },
    {
      id: "nb-jobs",
      name: "Nightly jobs",
      kind: "worker",
      x: 890,
      y: 230,
      does: "Back up the database and clear expired sessions",
      tech: null,
      ifStops: "No new backups, and old sessions pile up. The Notebook still works.",
      whenBusy: null,
      dep: null,
    },
  ],
  arrows: [
    {
      id: "nbl-open",
      from: "nb-you",
      to: "nb-screens",
      how: "call",
      what: "uses",
      note: null,
    },
    {
      id: "nbl-ask",
      from: "nb-screens",
      to: "nb-server",
      how: "call",
      what: "pages, changes",
      note: null,
    },
    {
      id: "nbl-read",
      from: "nb-server",
      to: "nb-db",
      how: "read",
      what: "queries",
      note: null,
    },
    {
      id: "nbl-google",
      from: "nb-server",
      to: "nb-google",
      how: "call",
      what: "who is it?",
      note: null,
    },
    {
      id: "nbl-tidy",
      from: "nb-jobs",
      to: "nb-db",
      how: "read",
      what: null,
      note: null,
    },
    {
      id: "nbl-backup",
      from: "nb-jobs",
      to: "nb-s3",
      how: "call",
      what: "backup file",
      note: null,
    },
  ],
  flows: [
    {
      id: "nbf1",
      name: "Sign in",
      steps: [
        {
          id: "nbf1-1",
          arrowId: "nbl-open",
          say: "You click Sign in with Google",
        },
        {
          id: "nbf1-2",
          arrowId: "nbl-ask",
          say: "The screen asks the server to start the sign-in",
        },
        {
          id: "nbf1-3",
          arrowId: "nbl-google",
          say: "Google checks who you are. Only ADMIN_EMAIL gets in",
        },
        {
          id: "nbf1-4",
          arrowId: "nbl-read",
          say: "The server saves your session",
        },
      ],
    },
    {
      id: "nbf2",
      name: "Sign out, here or on another device",
      steps: [
        {
          id: "nbf2-1",
          arrowId: "nbl-open",
          say: "You sign out, or pick another device in the profile menu",
        },
        {
          id: "nbf2-2",
          arrowId: "nbl-ask",
          say: "The screen sends which session to end",
        },
        {
          id: "nbf2-3",
          arrowId: "nbl-read",
          say: "The server deletes that session's row, so it stops working at once",
        },
      ],
    },
    {
      id: "nbf3",
      name: "Open a page",
      steps: [
        {
          id: "nbf3-1",
          arrowId: "nbl-open",
          say: "You open a page",
        },
        {
          id: "nbf3-2",
          arrowId: "nbl-ask",
          say: "The screen asks the server for it",
        },
        {
          id: "nbf3-3",
          arrowId: "nbl-read",
          say: "The server checks it's you, reads what the page needs and sends the page ready to show",
        },
      ],
    },
    {
      id: "nbf4",
      name: "Save a change",
      steps: [
        {
          id: "nbf4-1",
          arrowId: "nbl-open",
          say: "You change something and save",
        },
        {
          id: "nbf4-2",
          arrowId: "nbl-ask",
          say: "The screen calls that change's action, e.g. saveTopic()",
        },
        {
          id: "nbf4-3",
          arrowId: "nbl-read",
          say: "The server checks it's you, checks the input and saves the row. The answer uses the one response structure",
        },
      ],
    },
    {
      id: "nbf5",
      name: "Save a plan that's open in two tabs",
      steps: [
        {
          id: "nbf5-1",
          arrowId: "nbl-open",
          say: "You save in the older tab",
        },
        {
          id: "nbf5-2",
          arrowId: "nbl-ask",
          say: "The screen sends the plan with the updated_at it started from",
        },
        {
          id: "nbf5-3",
          arrowId: "nbl-read",
          say: "The row has changed since, so nothing is saved. You get a 409 and a note to reload",
        },
      ],
    },
    {
      id: "nbf6",
      name: "Delete something, with Undo",
      steps: [
        {
          id: "nbf6-1",
          arrowId: "nbl-open",
          say: "You delete it. It goes from the page at once, with Undo in a note",
        },
        {
          id: "nbf6-2",
          arrowId: "nbl-ask",
          say: "Once the Undo time has passed, the screen sends the delete. Undo, or closing the tab, means it's never sent",
        },
        {
          id: "nbf6-3",
          arrowId: "nbl-read",
          say: "The server deletes the row, and takes its id out of every list that has it",
        },
      ],
    },
    {
      id: "nbf7",
      name: "Practise a question",
      steps: [
        {
          id: "nbf7-1",
          arrowId: "nbl-open",
          say: "You open Practice",
        },
        {
          id: "nbf7-2",
          arrowId: "nbl-ask",
          say: "The screen asks for today's round, then sends each answer as you give it",
        },
        {
          id: "nbf7-3",
          arrowId: "nbl-read",
          say: "The server picks the questions that are due, and saves your latest answer with each one",
        },
      ],
    },
    {
      id: "nbf8",
      name: "Jump to a page with Ctrl K",
      steps: [
        {
          id: "nbf8-1",
          arrowId: "nbl-open",
          say: "You press Ctrl K and type",
        },
        {
          id: "nbf8-2",
          arrowId: "nbl-ask",
          say: "The first time, the screen asks for the names of every page. After that it searches them in the browser",
        },
        {
          id: "nbf8-3",
          arrowId: "nbl-read",
          say: "The server reads just the names, not the text",
        },
      ],
    },
    {
      id: "nbf9",
      name: "Back up the data",
      steps: [
        {
          id: "nbf9-1",
          arrowId: "nbl-tidy",
          say: "Every night, the job copies the database",
        },
        {
          id: "nbf9-2",
          arrowId: "nbl-backup",
          say: "It puts the copy in Amazon S3",
        },
      ],
    },
    {
      id: "nbf10",
      name: "Clear expired sessions",
      steps: [
        {
          id: "nbf10-1",
          arrowId: "nbl-tidy",
          say: "Every night, the job deletes sessions and sign-in checks that have ended",
        },
      ],
    },
  ],
  decisions: [
    {
      id: "nbd1",
      chose: "The admin is its own Next.js app, apart from the customer portal",
      why: "A bug or a deploy in one doesn't touch the other, and no admin code reaches the public site. The Notebook is one part of the admin.",
      insteadOf: "One app for both",
    },
    {
      id: "nbd2",
      chose: "Google sign-in through better-auth, and only ADMIN_EMAIL gets in",
      why: "No passwords to store, reset or leak. Only one person ever signs in, and Google already checks it's you.",
      insteadOf: "Email and password sign-in",
    },
    {
      id: "nbd3",
      chose: "Sessions kept in the database, with only a token in the cookie",
      why: "Signing out works at once: delete the row and the cookie stops working, on any device.",
      insteadOf: "A self-contained token (JWT) in the cookie",
    },
    {
      id: "nbd4",
      chose: "Every page and every action checks it's you, on the server",
      why: "An action can be called without opening its page, so checking the page alone isn't enough. Both use requireAdmin().",
      insteadOf: "Checking only in the browser, or only on pages",
    },
    {
      id: "nbd5",
      chose: "Pages read the database on the server; every change is a server action",
      why: "Only our own screens use this data, so there's no read API to build or protect. That's why the Notebook's 19 APIs are all changes.",
      insteadOf: "An API for every read as well",
    },
    {
      id: "nbd6",
      chose: "One response structure for every API",
      why: "The screens handle every answer and every error the same way. One shared helper builds them all.",
      insteadOf: "Each API shaping its own answer",
    },
    {
      id: "nbd7",
      chose: "PostgreSQL, with the Notebook's tables in their own schema, notebook",
      why: "The data is small and its tables point to each other. More apps will join the admin, and a schema each means names like notes never collide.",
      insteadOf: "A database for each app, or a prefix on every table name",
    },
    {
      id: "nbd8",
      chose: "No user_id on any table",
      why: "Only you use the Notebook, and every page checks you're signed in.",
      insteadOf: "A user_id column on every table",
    },
    {
      id: "nbd9",
      chose: "A plan and a product are one row each, with their content in jsonb",
      why: "They're always opened and saved whole, so splitting them into tables buys nothing: 9 tables instead of 47. The biggest plan is about 160 KB, well under the 1 MB Next.js accepts in one save.",
      insteadOf: "A table for every part",
    },
    {
      id: "nbd10",
      chose: "Links between rows are lists of ids, not tables of their own",
      why: "There are only a few hundred rows, and the screens send lists anyway. The delete actions take an id out of every list; one that's missed is skipped on the page.",
      insteadOf: "A table for each kind of link: 12 tables instead of 9",
    },
    {
      id: "nbd11",
      chose: "Practice keeps your latest answer, with the question itself",
      why: "The result stays right when other questions are moved or deleted.",
      insteadOf: "A table with every answer you've given",
    },
    {
      id: "nbd12",
      chose: "A delete is sent only after its Undo time has passed",
      why: "Undo then has nothing to put back. Closing the tab early keeps the item, which is the safer way round.",
      insteadOf: "Deleting at once and putting the row back on Undo",
    },
    {
      id: "nbd13",
      chose: "Saving a plan or a product checks that nobody saved it first",
      why: "Each saves as one whole row, so an old tab could wipe out newer work.",
      insteadOf: "The last save wins",
    },
    {
      id: "nbd14",
      chose: "\"Today\" is always India's day (Asia/Kolkata), set once in the code",
      why: "Due dates, snoozes and practice all change day at midnight. The server's clock is on India time now, but a new server or a test run may not be, so the code says it instead of relying on that.",
      insteadOf: "Whatever date the server's clock gives",
    },
    {
      id: "nbd15",
      chose: "Ctrl K searches page names in the browser",
      why: "There are a few hundred names, so one small list is quick and answers as you type. It finds pages, not words inside them.",
      insteadOf: "A search API",
    },
    {
      id: "nbd16",
      chose: "Display choices stay in the browser",
      why: "Light or dark, open menus and the last topic you opened are only about this device.",
      insteadOf: "A table of preferences",
    },
    {
      id: "nbd17",
      chose: "Backups go to Amazon S3, not the server's own disk",
      why: "A backup on the same server is lost along with it.",
      insteadOf: "A folder on the server",
    },
    {
      id: "nbd18",
      chose: "Jobs run from the server's own timers",
      why: "There are only a few, all at night, and each can wait a day. A queue would be one more thing to run.",
      insteadOf: "A queue with workers",
    },
  ],
};

export const planDesign: Record<string, typeof notebook> = { notebook, admin: notebook };
