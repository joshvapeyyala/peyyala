// Everything the site says, in every template. Shared because the admin
// portal shows parts of it too (projects, services, the current job).
// Copied from the final designs: C:\Users\J\source\design\22-clay.html and 23-clean.html.
import type { Site } from "./types";

const email = "joshvapeyyala@gmail.com";

export const site: Site = {
  brand: {
    name: "Peyyala",
    initials: "JP",
    tagline: "Web apps, built start to finish",
    description: "Peyyala designs, builds and launches web apps, start to finish. The studio of Joshva Peyyala, and the home of CareDeck, Xpensefy and Lineage.",
  },

  person: {
    name: "Joshva Peyyala",
    email,
  },

  header: {
    cta: { text: "Start a project", emoji: "👋", href: "/contact" },
    menuLabel: "Menu",
  },

  hero: {
    hello: "Peyyala, a web studio by Joshva Peyyala",
    title: { start: "I build web apps,", highlight: "start to finish." },
    lead: "You bring the idea. I design it, build it and put it online, ready for people to use.",
    cta: { label: "See my apps →", href: "/work" },
    facts: [
      { id: "years", value: "3", label: "years’ experience" },
      { id: "apps", value: "3", label: "apps online" },
    ],
    status: "Available for projects & roles",
    layers: [
      { id: "db", name: "Database", emoji: "🗄️", tools: "Postgres · MySQL" },
      { id: "api", name: "API", emoji: "🔌", tools: "Node · Express" },
      { id: "ui", name: "Interface", emoji: "🖥️", tools: "React · Next.js" },
      { id: "deploy", name: "Deploy", emoji: "☁️", tools: "AWS · Docker" },
    ],
    stack: { layerLabel: "Layer", hint: "Hover (or tap) to pull the stack apart" },
  },

  how: {
    eyebrow: { text: "How I build", emoji: "🛠️" },
    title: "Watch an app come together.",
    lead: "Every app I make goes through these four steps, plus the work you don’t see that keeps it safe and fast. I do all of it myself.",
    steps: [
      {
        id: "foundation",
        title: "Lay the foundation",
        text: "Design the database around how your business actually works, so every customer, order and booking has its place.",
        tools: ["PostgreSQL", "MySQL", "Prisma", "Redis"],
        caption: "Step 1 of 4 · the database",
        url: "localhost:3000",
        extras: [
          { id: "bk", emoji: "💾", title: "Backups", text: "Your data is copied regularly, so it can always be restored.", tags: "Snapshots · restore", caption: "Inside step 1 · backups" },
        ],
      },
      {
        id: "api",
        title: "Wire up the API",
        text: "Build the server that reads and writes that data safely, with sign-in, permissions and validation.",
        tools: ["Node.js", "Express", "Zod", "OAuth · JWT"],
        caption: "Step 2 of 4 · the API",
        url: "localhost:3000/api",
        extras: [
          { id: "sec", emoji: "🔒", title: "Security", text: "Sign-in, permissions and safe passwords, so people only see what they should.", tags: "Auth · roles · hashing", caption: "Inside step 2 · security" },
          { id: "rl", emoji: "🚦", title: "Rate limiting", text: "Nobody can flood your app with requests or keep guessing passwords.", tags: "Throttling · lockouts", caption: "Inside step 2 · rate limiting" },
          { id: "al", emoji: "📜", title: "Audit logs", text: "A clear record of who changed what, and when.", tags: "Activity history", caption: "Inside step 2 · audit logs" },
        ],
      },
      {
        id: "screens",
        title: "Craft the screens",
        text: "Make the part people actually see: fast, friendly and good on phones.",
        tools: ["React", "Next.js", "TypeScript", "Tailwind"],
        caption: "Step 3 of 4 · the screens",
        url: "localhost:3000/app",
        extras: [
          { id: "ts", emoji: "✅", title: "Testing", text: "Every change is checked, so it doesn’t break what already works.", tags: "Automated tests · CI", caption: "Inside step 3 · testing" },
          { id: "sp", emoji: "⚡", title: "Speed", text: "Pages load fast, even on a slow phone connection.", tags: "Caching · image optimisation", caption: "Inside step 3 · speed" },
        ],
      },
      {
        id: "live",
        title: "Ship it live 🎉",
        text: "Put it on a real server, set it up so updates go out automatically, and keep it running.",
        tools: ["AWS", "Docker", "GitHub Actions", "Vercel"],
        caption: "Step 4 of 4 · it’s live! 🎉",
        url: "yourapp.com",
        extras: [
          { id: "mo", emoji: "📈", title: "Monitoring", text: "I hear about errors before your users do.", tags: "Logs · alerts · uptime", caption: "Inside step 4 · monitoring" },
          { id: "seo", emoji: "🔎", title: "Found on Google", text: "Set up so search engines can find it, and it looks right when it’s shared.", tags: "SEO · meta tags · sitemap", caption: "Inside step 4 · found on Google" },
        ],
      },
    ],
    extraLabel: "The part you don’t see",
    stage: {
      live: "Live",
      tables: [
        { id: "users", name: "users", columns: ["id", "name", "email"] },
        { id: "orders", name: "orders", columns: ["id", "user_id", "total"] },
        { id: "items", name: "items", columns: ["id", "order_id", "name"] },
      ],
      endpoints: [
        { id: "get-users", method: "GET", path: "/users", extra: "sec" },
        { id: "post-orders", method: "POST", path: "/orders", extra: "rl" },
        { id: "patch-items", method: "PATCH", path: "/items", extra: "al" },
      ],
    },
  },

  work: {
    eyebrow: { text: "My apps", emoji: "🚀" },
    title: "Three apps, all live, all mine.",
    lead: "Each one built from the first table to the live link, by me.",
    liveLabel: "Live",
    moreLabel: "More about",
    page: { back: { label: "← All apps", href: "/work" }, by: "by Peyyala", builtWith: "Built with", more: "More from Peyyala" },
    apps: [
      {
        id: "caredeck",
        name: "CareDeck",
        emoji: "🩺",
        category: "Clinic management SaaS",
        summary: "Appointments, patient records and billing for homeopathy, dental and general-medicine clinics. Real clinics use it every day.",
        features: [
          { id: "appointments", emoji: "📅", title: "Appointments", text: "The clinic’s bookings in one place." },
          { id: "records", emoji: "📋", title: "Patient records", text: "Each patient’s details, kept together." },
          { id: "billing", emoji: "🧾", title: "Billing", text: "Bills made in the same app as the visit." },
        ],
        tools: ["Next.js", "PostgreSQL", "Prisma", "Docker", "AWS"],
        link: { label: "Visit caredeck.in ↗", href: "https://caredeck.in", external: true },
        image: { src: "/work/caredeck.png", alt: "CareDeck landing page", width: 1440, height: 900 },
      },
      {
        id: "xpensefy",
        name: "Xpensefy",
        emoji: "💸",
        category: "Expense & budget tracker",
        summary: "Tells you if you’re on pace for the month. Category budgets, auto-sorting by shop name, and CSV export.",
        features: [
          { id: "pace", emoji: "🎯", title: "Budgets with a pace", text: "See if you’re on track for the month." },
          { id: "sorting", emoji: "🏷️", title: "Sorts itself", text: "Picks the category from the shop’s name." },
          { id: "export", emoji: "📤", title: "CSV export", text: "Take your data out whenever you like." },
        ],
        tools: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
        link: { label: "Try Xpensefy ↗", href: "https://xpensefy.peyyala.com", external: true },
        image: { src: "/work/xpensefy.png", alt: "Xpensefy landing page", width: 1440, height: 900 },
      },
      {
        id: "lineage",
        name: "Lineage",
        emoji: "🌳",
        category: "Private family tree",
        summary: "An invite-only family tree that works out how any two people are related, even across marriages and half-siblings.",
        features: [
          { id: "relation", emoji: "🔗", title: "Finds the relation", text: "Pick two people and see how they’re related." },
          { id: "families", emoji: "💍", title: "Real families", text: "Handles marriages and half-siblings." },
          { id: "invite", emoji: "🔒", title: "Invite only", text: "Only the people you invite can see it." },
        ],
        tools: ["Next.js", "PostgreSQL", "Prisma", "Google sign-in"],
        link: { label: "Visit Lineage ↗", href: "https://lineage.peyyala.com", external: true },
        image: { src: "/work/lineage.png", alt: "Lineage landing page", width: 1440, height: 900 },
      },
    ],
  },

  studio: {
    eyebrow: { text: "About Peyyala", emoji: "🏠" },
    title: "One studio, one person, every layer.",
    lead: "Peyyala is the web studio of Joshva Peyyala. I design, build and launch every app here myself, so you always talk to the person doing the work.",
  },

  about: {
    eyebrow: { text: "Experience", emoji: "💼" },
    title: "3 years of building real things.",
    lead: "I’ve built APIs, databases, sign-in systems and the screens on top of them: at Tilli Software, now at Ninea.ai, and in three live apps of my own.",
    skills: [
      { id: "frontend", label: { text: "Frontend", emoji: "🎨" }, skills: ["React", "Next.js", "TypeScript", "Tailwind"] },
      { id: "backend", label: { text: "Backend", emoji: "⚙️" }, skills: ["Node.js", "Express", "Zod", "OAuth", "Swagger"] },
      { id: "data", label: { text: "Data", emoji: "🗄️" }, skills: ["PostgreSQL", "MySQL", "Prisma", "Redis"] },
      { id: "cloud", label: { text: "Cloud", emoji: "☁️" }, skills: ["AWS", "Docker", "GitHub Actions", "Vercel"] },
      { id: "ai", label: { text: "AI", emoji: "🤖" }, skills: ["LLM apps", "RAG", "Prompt design"], isNew: true },
    ],
    resume: { text: "Download résumé", emoji: "📄", href: "/Joshva_Peyyala_Resume.pdf" },
    timeline: [
      {
        kind: "job",
        id: "ninea",
        emoji: "🚀",
        when: "Oct 2026 – Now",
        current: "Working here now",
        title: "Ninea.ai",
        place: "Full-stack developer · Remote",
        roles: [
          {
            id: "ninea-fullstack",
            points: [
              "Building caniapply.ai, an AI job-search app that scores your résumé against a job and tailors it to fit.",
              "Work on the frontend and the backend, and handle the deployments on AWS.",
            ],
          },
        ],
        link: { label: "Visit caniapply.ai ↗", href: "https://caniapply.ai", external: true },
      },
      {
        kind: "job",
        id: "tilli",
        emoji: "🏢",
        when: "Jan 2024 – Jun 2026 · 2.5 years",
        title: "Tilli Software",
        place: "Hyderabad",
        roles: [
          {
            id: "tilli-engineer",
            title: "Software Engineer",
            when: "Sep 2024 – Jun 2026",
            points: [
              "Built REST APIs and server-side services with Node.js and Express.js.",
              "Owned MySQL database design, queries and migrations.",
              "Built sign-in, permissions and request-validation layers.",
              "Shipped React.js and Next.js features too.",
            ],
          },
          {
            id: "tilli-intern",
            title: "Software Engineer Intern",
            when: "Jan – Aug 2024",
            points: ["Built features for enterprise web apps with Node.js, Express.js and MySQL."],
          },
        ],
        promotion: "Promoted from intern",
      },
      {
        kind: "apps",
        id: "own-apps",
        emoji: "🛠️",
        when: "Alongside my jobs",
        title: "My own apps",
        text: "Designed, built and launched three live apps on my own, from the database to the server.",
      },
    ],
  },

  services: {
    eyebrow: { text: "Work with me", emoji: "🤝" },
    title: "Got an idea? Let’s make it real.",
    lead: "I take on a few freelance projects alongside my day job, so each one gets my full attention. You work with me directly, start to finish.",
    services: [
      { id: "mvp", emoji: "🌟", title: "MVPs for founders", text: "Turn an idea into a working first version you can put in front of real users.", points: ["Scope to launch", "Vercel or AWS", "Built to grow"] },
      { id: "saas", emoji: "🧩", title: "Web apps & SaaS", text: "Multi-tenant platforms and management tools for real businesses. Built end to end and deployed.", points: ["Customer portals", "Admin portals", "Platform admin portal"] },
      { id: "support", emoji: "🔧", title: "Ongoing support", text: "Keep your app healthy and growing after launch. New features, fixes and updates when you need them.", points: ["New features", "Bug fixes", "Hosting & updates"] },
    ],
    more: { label: "How working together goes →", href: "/services" },
    flowTitle: "How working together goes",
    flow: [
      { id: "chat", title: "Chat 💬", text: "Tell me your idea. We talk through the problem and what success looks like." },
      { id: "plan", title: "Plan 📝", text: "You get a written scope, a timeline and a fixed price." },
      { id: "build", title: "Build 🛠️", text: "A demo every week on a live link, so you always see progress." },
      { id: "launch", title: "Launch 🚀", text: "It goes live, I hand everything over, and I’m here for fixes for an agreed period." },
    ],
    start: {
      emoji: "💡",
      title: "Have something in mind?",
      text: "Tell me what you want to build. You’ll get a written plan and a fixed price before any work starts.",
      cta: { label: "Start a project →", href: "/contact" },
    },
  },

  contact: {
    title: { text: "Say hi!", emoji: "👋" },
    text: "Need an app built, or just want to talk shop? I’d love to hear from you.",
    reply: "Usually replies within a day",
    copy: { idle: "Copy", done: "Copied! ✓" },
    links: [
      { label: "LinkedIn ↗", href: "https://www.linkedin.com/in/joshva-peyyala", external: true },
      { label: "GitHub ↗", href: "https://github.com/joshvapeyyala", external: true },
    ],
  },

  footer: {
    text: "© 2026 Peyyala · Made with 🧡 by Joshva Peyyala",
  },
};
