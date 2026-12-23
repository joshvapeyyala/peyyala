// The shape of everything the customer portal says. Every template reads the
// same data (site.ts), so the wording can't drift between templates.
// Every list item has a stable id.

/** Text with an optional emoji. Templates choose whether to show the emoji. */
export type Label = { text: string; emoji?: string };

export type Link = { label: string; href: string; external?: boolean };

/** The label, heading and intro paragraph that open most sections */
export type SectionIntro = { eyebrow: Label; title: string; lead: string };

/** The studio's name, as the logo and search engines say it */
export type Brand = { name: string; initials: string; tagline: string; description: string };

export type Person = {
  name: string;
  email: string;
};

export type NavLink = { id: string; label: string; href: string };

/** The menu's links are the pages (pages.ts). menuLabel names the phone's menu button. */
export type Header = { cta: Label & { href: string }; menuLabel: string };

/** One layer of the stack the hero pictures (clay blocks, 3D plates) */
export type StackLayer = { id: string; name: string; emoji: string; tools: string };

export type Hero = {
  hello: string;
  title: { start: string; highlight: string };
  lead: string;
  cta: Link;
  facts: { id: string; value: string; label: string }[];
  status: string;
  /** Bottom layer first */
  layers: StackLayer[];
  /** Labels for heroes that draw the layers as an interactive stack */
  stack: { layerLabel: string; hint: string };
};

/** A "part you don't see" inside a How I build step */
export type BuildExtra = {
  id: string;
  emoji: string;
  title: string;
  text: string;
  tags: string;
  /** The stage caption while this card is in view */
  caption: string;
};

export type BuildStep = {
  id: string;
  title: string;
  text: string;
  tools: string[];
  /** The stage caption and address bar while this step is in view */
  caption: string;
  url: string;
  extras: BuildExtra[];
};

export type How = SectionIntro & {
  steps: BuildStep[];
  /** The small label above each extra's title */
  extraLabel: string;
  /** What the stage draws: database tables, API endpoints and the live badge */
  stage: {
    live: string;
    tables: { id: string; name: string; columns: string[] }[];
    /** extra: the id of the BuildExtra whose badge sits on this endpoint */
    endpoints: { id: string; method: string; path: string; extra: string }[];
  };
};

export type App = {
  id: string;
  name: string;
  emoji: string;
  category: string;
  summary: string;
  /** What it does, on the app's own page */
  features: { id: string; emoji: string; title: string; text: string }[];
  tools: string[];
  link: Link;
  image: { src: string; alt: string; width: number; height: number };
};

export type Work = SectionIntro & {
  /** The badge next to each app's name */
  liveLabel: string;
  /** Before the app's name, on the button to its own page */
  moreLabel: string;
  /** The words every app's own page shares */
  page: { back: Link; by: string; builtWith: string; more: string };
  apps: App[];
};

export type SkillRow = {
  id: string;
  label: Label;
  skills: string[];
  /** Skills that are new for me are drawn differently */
  isNew?: boolean;
};

export type Role = { id: string; title?: string; when?: string; points: string[] };

/** A job: one or more roles, newest first */
export type JobEntry = {
  kind: "job";
  id: string;
  emoji: string;
  when: string;
  current?: string;
  title: string;
  place: string;
  roles: Role[];
  /** Shown between the roles, e.g. "Promoted from intern" */
  promotion?: string;
  link?: Link;
};

/** My own apps, listed from the Work section's apps */
export type AppsEntry = {
  kind: "apps";
  id: string;
  emoji: string;
  when: string;
  title: string;
  text: string;
};

export type TimelineEntry = JobEntry | AppsEntry;

export type About = SectionIntro & {
  skills: SkillRow[];
  resume: Label & { href: string };
  timeline: TimelineEntry[];
};

export type Service = { id: string; emoji: string; title: string; text: string; points: string[] };

export type FlowStep = { id: string; title: string; text: string };

export type Services = SectionIntro & {
  services: Service[];
  /** On the home page, which shows only the cards: to the whole Services page */
  more: Link;
  flowTitle: string;
  flow: FlowStep[];
  start: { emoji: string; title: string; text: string; cta: Link };
};

export type Contact = {
  title: Label;
  text: string;
  reply: string;
  copy: { idle: string; done: string };
  links: Link[];
};

export type Footer = { text: string };

export type Site = {
  brand: Brand;
  person: Person;
  header: Header;
  hero: Hero;
  how: How;
  work: Work;
  /** What Peyyala is, on the About page */
  studio: SectionIntro;
  about: About;
  services: Services;
  contact: Contact;
  footer: Footer;
};
