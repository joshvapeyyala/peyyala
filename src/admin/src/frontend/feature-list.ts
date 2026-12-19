// Every app in the admin, in order. The launcher, the breadcrumbs and Ctrl K
// are made from this list. To add one: a line here, and a folder with the same
// id in frontend/features/ and backend/features/.
import type { NavSection } from "./components/frame/nav";
import type { IconName } from "./components/ui/icon";
import { sections as notebookSections } from "./features/notebook/sections";

export type Feature = { id: string; name: string; about: string; icon: IconName; ready: boolean; sections?: NavSection[] };

export const features: Feature[] = [
  { id: "notebook", name: "Notebook", about: "Plans, products, learning and work", icon: "notebook", ready: true, sections: notebookSections },
  { id: "website", name: "Website", about: "Visitors, and what's live", icon: "globe", ready: false },
  { id: "inbox", name: "Inbox", about: "Messages from the site and email", icon: "inbox", ready: false },
  { id: "monitoring", name: "Monitoring", about: "Every product's endpoints", icon: "pulse", ready: false },
  { id: "audit", name: "Audit", about: "What happened, in every product", icon: "audit", ready: false },
  { id: "tests", name: "Tests", about: "Results, runs and screenshots", icon: "check", ready: false },
  { id: "settings", name: "Settings", about: "The site's template and email", icon: "sliders", ready: false },
];
