// Every page of the customer portal, once. The routes, the menu, the footer,
// the site map and what Google shows for a page all come from this list.
import { site } from "./site";
import type { App, NavLink } from "./types";

/** What a page can be made of. Each template draws these its own way. */
export type PageSection = "hero" | "how" | "work" | "studio" | "about" | "services" | "contact" | "flow" | "app";

export type Page = {
  id: string;
  /** Its address: "/" or "/work/caredeck" */
  path: string;
  /** The link's name in the menu; pages without one aren't in it */
  menu?: string;
  /** What the browser tab and search results say */
  title: string;
  description: string;
  /** In page order (header and footer sit outside <main>) */
  sections: PageSection[];
  /** The app an app page is about */
  app?: App;
};

const { brand, work } = site;
const titled = (name: string) => `${name} | ${brand.name}`;

/** The address of an app's own page */
export const appPath = (app: App) => `/work/${app.id}`;

export const homePage: Page = {
  id: "home",
  path: "/",
  title: `${brand.name} | ${brand.tagline}`,
  description: brand.description,
  sections: ["hero", "how", "work", "services", "contact"],
};

export const pages: Page[] = [
  homePage,
  {
    id: "work",
    path: "/work",
    menu: "Work",
    title: titled("Work"),
    description: "Three live apps: CareDeck for clinics, Xpensefy for budgets and Lineage for families.",
    sections: ["work"],
  },
  {
    id: "services",
    path: "/services",
    menu: "Services",
    title: titled("Services"),
    description: "First versions for founders, web apps and SaaS, and support after launch.",
    sections: ["services"],
  },
  {
    id: "about",
    path: "/about",
    menu: "About",
    title: titled("About"),
    description: "Peyyala is the web studio of Joshva Peyyala, a full-stack developer.",
    sections: ["studio", "about"],
  },
  {
    id: "contact",
    path: "/contact",
    menu: "Contact",
    title: titled("Contact"),
    description: "Tell me your idea. You get a written plan and a fixed price before any work starts.",
    sections: ["contact", "flow"],
  },
  ...work.apps.map((app) => ({
    id: app.id,
    path: appPath(app),
    title: titled(`${app.name}: ${app.category}`),
    description: app.summary,
    sections: ["app" as const],
    app,
  })),
];

export const menuLinks: NavLink[] = pages.flatMap(({ id, path, menu }) => (menu ? [{ id, label: menu, href: path }] : []));

export const appLinks: NavLink[] = work.apps.map((app) => ({ id: app.id, label: app.name, href: appPath(app) }));

export function findPage(path: string): Page | undefined {
  return pages.find((page) => page.path === path);
}
