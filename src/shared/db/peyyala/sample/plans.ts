// Your plans, from the design (pnpm db:sample plans). Each Plan page adds its part.
import type { plans as table } from "../schema";

export const plans: Omit<typeof table.$inferInsert, "position">[] = [
  {
    slug: "notebook",
    name: "Notebook",
    live: false,
    for: "admin.peyyala.com",
    content: {
      users: "Only you, the site owner",
      url: "admin.peyyala.com/notebook",
      repo: "github.com/joshvapeyyala/peyyala",
      about:
        "Your notebook inside the admin: Home for the day, Plan for what you're about to build, Products for each product's guide, Learn for topics and practice, and Work for to-dos and the log. Pages read first; adding, changing and deleting happen in pop-ups that save at once, with Undo.",
      not: "Anyone else signing in or seeing it. A public API. Working offline. Two open tabs updating each other live. Importing from other note apps.",
    },
  },
  {
    slug: "admin",
    name: "Admin",
    live: false,
    for: "admin.peyyala.com",
    content: {
      users: "Only you, the site owner",
      url: "admin.peyyala.com",
      repo: "github.com/joshvapeyyala/peyyala",
      about:
        "The private apps behind peyyala.com, in one app: Dashboard, Inbox and Settings for the site; the Notebook; and Audit, APIs and Tests, which watch every product. Infra comes later. Only you sign in, with Google.",
      not: "Other people signing in. A public API. A mobile app.",
    },
  },
];
