// Each product's workflows and their groups, from the design (pnpm db:sample
// products). What isn't known yet is [in square brackets].
import type { ProductGroup, ProductWorkflow } from "../schema";

export const productWorkflows: Record<string, { workflowGroups: ProductGroup[]; workflows: ProductWorkflow[] }> = {
  caredeck: {
    workflowGroups: [
      {
        id: "accounts",
        name: "Accounts",
        hint: "signing up, logging in, and who can do what",
      },
      {
        id: "patients",
        name: "Patients",
        hint: "their records, from the first visit on",
      },
      {
        id: "visits",
        name: "Appointments and billing",
        hint: "booking the day, and charging for it",
      },
    ],
    workflows: [
      {
        id: "signup",
        groupId: "accounts",
        name: "Create a clinic account",
        oneLine: "A clinic owner signs up and sets up their clinic.",
        start: "A clinic owner opens caredeck.in and clicks Sign up.",
        end: "The clinic exists and the owner is signed in.",
        steps: [
          {
            id: "s1",
            by: "person",
            does: "Fills in their name, email and the clinic's name.",
            how: "[Which fields the form asks for]",
            fails: [],
            uses: [],
          },
          {
            id: "s2",
            by: "app",
            does: "Checks the form and sends it to the server.",
            how: null,
            fails: [],
            uses: [],
          },
          {
            id: "s3",
            by: "server",
            does: "Creates the clinic and the owner's account.",
            how: "Saved in PostgreSQL through Prisma.",
            fails: [
              "That email already has an account.",
            ],
            uses: [],
          },
          {
            id: "s4",
            by: "email",
            does: "Sends a welcome email.",
            how: "From CareDeck's own SES identity. [Does it ask them to verify the email?]",
            fails: [
              "[What happens if the welcome email bounces]",
            ],
            uses: [
              "send",
            ],
          },
          {
            id: "s5",
            by: "app",
            does: "Opens the clinic's dashboard.",
            how: null,
            fails: [],
            uses: [],
          },
        ],
        fails: [],
        topics: [
          "overview",
          "data",
        ],
      },
      {
        id: "login",
        groupId: "accounts",
        name: "Log in",
        oneLine: "Someone at the clinic signs in.",
        start: "They open caredeck.in and click Log in.",
        end: "They see their clinic's dashboard.",
        steps: [
          {
            id: "s1",
            by: "person",
            does: "Enters how they sign in.",
            how: "[How clinics sign in: a password, Google, or a code?]",
            fails: [],
            uses: [
              "google",
            ],
          },
          {
            id: "s2",
            by: "server",
            does: "Checks it and starts a session.",
            how: "[Where sessions are kept]",
            fails: [
              "Wrong password, or the wrong account.",
              "[Too many tries: is there a lockout?]",
            ],
            uses: [],
          },
          {
            id: "s3",
            by: "app",
            does: "Opens the dashboard for their role.",
            how: "Who can see what depends on their role. [Which roles there are]",
            fails: [],
            uses: [],
          },
        ],
        fails: [],
        topics: [
          "data",
        ],
      },
      {
        id: "patient",
        groupId: "patients",
        name: "Register a patient",
        oneLine: "The front desk adds a new patient.",
        start: "A new patient arrives at the front desk.",
        end: "The patient has a record and can be booked.",
        steps: [
          {
            id: "s1",
            by: "person",
            does: "Opens Patients and clicks New patient.",
            how: "Usually the receptionist.",
            fails: [],
            uses: [],
          },
          {
            id: "s2",
            by: "person",
            does: "Types the patient's name, phone and age.",
            how: "[What else the form asks for]",
            fails: [
              "[No phone number: is that allowed?]",
            ],
            uses: [],
          },
          {
            id: "s3",
            by: "app",
            does: "Warns if a patient with that phone number already exists.",
            how: "[Is there a duplicate check?]",
            fails: [
              "The same patient is registered twice.",
            ],
            uses: [],
          },
          {
            id: "s4",
            by: "server",
            does: "Saves the patient record to the clinic.",
            how: "Only this clinic can see it.",
            fails: [],
            uses: [],
          },
        ],
        fails: [],
        topics: [
          "records",
          "data",
        ],
      },
      {
        id: "book",
        groupId: "visits",
        name: "Book an appointment",
        oneLine: "The front desk books a patient in.",
        start: "A patient asks for a time.",
        end: "The appointment is on the day's list.",
        steps: [
          {
            id: "s1",
            by: "person",
            does: "Picks the patient and the doctor.",
            how: null,
            fails: [],
            uses: [],
          },
          {
            id: "s2",
            by: "app",
            does: "Shows the free times that day.",
            how: null,
            fails: [],
            uses: [],
          },
          {
            id: "s3",
            by: "person",
            does: "Picks a time.",
            how: null,
            fails: [],
            uses: [],
          },
          {
            id: "s4",
            by: "server",
            does: "Saves the appointment.",
            how: null,
            fails: [
              "[Two bookings at the same time: is that blocked?]",
            ],
            uses: [],
          },
          {
            id: "s5",
            by: "app",
            does: "Adds it to the day's list.",
            how: null,
            fails: [],
            uses: [],
          },
        ],
        fails: [],
        topics: [
          "appts",
          "day",
        ],
      },
    ],
  },
  xpensefy: {
    workflowGroups: [
      {
        id: "accounts",
        name: "Accounts",
        hint: "signing up, logging in, and who can do what",
      },
      {
        id: "money",
        name: "Expenses",
        hint: "adding them, and keeping to the budget",
      },
      {
        id: "nudges",
        name: "Reminders and email",
        hint: "what it sends you, and when",
      },
    ],
    workflows: [
      {
        id: "signin",
        groupId: "accounts",
        name: "Sign in with Google",
        oneLine: "Someone signs in, or signs up, with their Google account.",
        start: "They open Xpensefy and click Continue with Google.",
        end: "They see this month's budget.",
        steps: [
          {
            id: "s1",
            by: "person",
            does: "Clicks Continue with Google.",
            how: null,
            fails: [],
            uses: [],
          },
          {
            id: "s2",
            by: "outside",
            does: "Google asks which account, then sends them back.",
            how: "Google sign-in, through Better Auth. No passwords.",
            fails: [
              "They cancel on Google's screen.",
            ],
            uses: [
              "google",
            ],
          },
          {
            id: "s3",
            by: "server",
            does: "Finds their account, or makes one, and starts a session.",
            how: "Kept in Postgres on Neon.",
            fails: [
              "Too many tries in a row are rate limited, with Upstash Redis.",
            ],
            uses: [
              "neon",
              "upstash",
            ],
          },
          {
            id: "s4",
            by: "app",
            does: "Opens this month's budget.",
            how: null,
            fails: [],
            uses: [],
          },
        ],
        fails: [],
        topics: [
          "start",
          "privacy",
        ],
      },
      {
        id: "addexp",
        groupId: "money",
        name: "Add an expense",
        oneLine: "Someone records what they spent.",
        start: "They tap Add.",
        end: "The month's pace is up to date.",
        steps: [
          {
            id: "s1",
            by: "person",
            does: "Types the amount and picks a category.",
            how: null,
            fails: [],
            uses: [],
          },
          {
            id: "s2",
            by: "server",
            does: "Saves the expense.",
            how: "In Postgres on Neon.",
            fails: [
              "[Offline: is the expense kept until it's back?]",
            ],
            uses: [
              "neon",
            ],
          },
          {
            id: "s3",
            by: "app",
            does: "Updates the month's pace.",
            how: null,
            fails: [],
            uses: [],
          },
          {
            id: "s4",
            by: "app",
            does: "Warns if a category is about to run over.",
            how: null,
            fails: [],
            uses: [],
          },
        ],
        fails: [],
        topics: [
          "add",
          "budgets",
          "categories",
        ],
      },
      {
        id: "remind",
        groupId: "nudges",
        name: "Evening reminder",
        oneLine: "A nudge to add today's expenses.",
        start: "It's evening and they haven't added anything today.",
        end: "They've added today's expenses, or ignored it.",
        steps: [
          {
            id: "s1",
            by: "server",
            does: "Checks who hasn't added anything today.",
            how: "[When it runs, and how]",
            fails: [],
            uses: [],
          },
          {
            id: "s2",
            by: "server",
            does: "Sends a web push notification.",
            how: null,
            fails: [
              "Notifications are turned off in the browser.",
            ],
            uses: [
              "push",
            ],
          },
          {
            id: "s3",
            by: "person",
            does: "Taps it and lands on Add an expense.",
            how: null,
            fails: [],
            uses: [],
          },
        ],
        fails: [],
        topics: [
          "reminder",
        ],
      },
    ],
  },
  lineage: {
    workflowGroups: [
      {
        id: "accounts",
        name: "Accounts",
        hint: "signing up, logging in, and who can do what",
      },
    ],
    workflows: [
      {
        id: "signin",
        groupId: "accounts",
        name: "Sign in with Google",
        oneLine: "Someone signs in with their Google account.",
        start: "They open Lineage and click Sign in.",
        end: "They see their family tree.",
        steps: [
          {
            id: "s1",
            by: "person",
            does: "Clicks Sign in with Google.",
            how: null,
            fails: [],
            uses: [],
          },
          {
            id: "s2",
            by: "outside",
            does: "Google asks which account, then sends them back.",
            how: "No passwords.",
            fails: [
              "They cancel on Google's screen.",
            ],
            uses: [
              "google",
            ],
          },
          {
            id: "s3",
            by: "server",
            does: "Finds their account and starts a session.",
            how: "[Which Postgres it uses]",
            fails: [],
            uses: [],
          },
          {
            id: "s4",
            by: "app",
            does: "Opens their family tree.",
            how: null,
            fails: [],
            uses: [],
          },
        ],
        fails: [],
        topics: [
          "start",
        ],
      },
    ],
  },
  bytenote: {
    workflowGroups: [
      {
        id: "accounts",
        name: "Accounts",
        hint: "signing up, logging in, and who can do what",
      },
    ],
    workflows: [
      {
        id: "signin",
        groupId: "accounts",
        name: "Sign in with Google",
        oneLine: "Someone signs in with their Google account.",
        start: "They open Bytenote and click Continue with Google.",
        end: "They see their notes.",
        steps: [
          {
            id: "s1",
            by: "person",
            does: "Clicks Continue with Google.",
            how: null,
            fails: [],
            uses: [],
          },
          {
            id: "s2",
            by: "outside",
            does: "Google asks which account, then sends them back.",
            how: "Google sign-in, through Better Auth.",
            fails: [
              "They cancel on Google's screen.",
            ],
            uses: [
              "google",
            ],
          },
          {
            id: "s3",
            by: "server",
            does: "Finds their account, or makes one, and starts a session.",
            how: "Kept in Postgres on Neon.",
            fails: [
              "Too many tries in a row are rate limited.",
            ],
            uses: [
              "neon",
              "upstash",
            ],
          },
          {
            id: "s4",
            by: "app",
            does: "Opens their notes.",
            how: null,
            fails: [],
            uses: [],
          },
        ],
        fails: [],
        topics: [
          "start",
        ],
      },
    ],
  },
};
