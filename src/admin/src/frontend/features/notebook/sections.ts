// The Notebook's sections and their pages, in order
import type { NavSection } from "../../components/frame/nav";

export const sections: NavSection[] = [
  {
    id: "home",
    name: "Home",
    about: "Your day at a glance",
    icon: "home",
    pages: [{ id: "", name: "Overview" }],
    inside: ["Overview"],
  },
  {
    id: "plan",
    name: "Plan",
    about: "What you're about to build, written down first",
    icon: "grid",
    pages: [{ id: "", name: "Plans" }],
    inside: ["Features", "System design", "Tables", "APIs", "Check"],
  },
  {
    id: "products",
    name: "Products",
    about: "Guides, the stack, and questions",
    icon: "box",
    pages: [{ id: "", name: "Products" }],
    inside: ["Overview", "Topics", "Workflows", "Stack", "Questions"],
  },
  {
    id: "learn",
    name: "Learn",
    about: "Topics, and practice to keep them",
    icon: "book",
    pages: [
      { id: "", name: "Overview" },
      { id: "topics", name: "Topics" },
      { id: "practice", name: "Practice" },
    ],
    inside: ["Topics", "Practice"],
  },
  {
    id: "work",
    name: "Work",
    about: "What to do, and what you did",
    icon: "task",
    pages: [
      { id: "", name: "Overview" },
      { id: "todo", name: "To do" },
      { id: "log", name: "Log" },
    ],
    inside: ["To do", "Log"],
  },
];
