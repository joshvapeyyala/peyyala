// The admin menu: sections of links, drawn by the side menu.
// A new admin page = a folder in app/(admin)/admin/(portal)/ plus a line here.
import type { IconName } from "./components/icon";

export type NavItem = {
  id: string;
  label: string;
  href: string;
  icon: IconName;
  /** Show the unread-message count beside it */
  count?: boolean;
};

export type NavSection = { id: string; label: string; items: NavItem[] };

export const nav: NavSection[] = [
  { id: "overview", label: "Overview", items: [{ id: "dashboard", label: "Dashboard", href: "/admin", icon: "dashboard" }] },
  { id: "messages", label: "Messages", items: [{ id: "inbox", label: "Inbox", href: "/admin/inbox", icon: "inbox", count: true }] },
  { id: "site", label: "Site", items: [{ id: "settings", label: "Settings", href: "/admin/settings", icon: "settings" }] },
];

/** Is this menu link the page we're on? "/admin" only matches itself. */
export function isCurrent(item: NavItem, pathname: string) {
  return item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
}
