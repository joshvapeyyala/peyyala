// Light or dark: what you picked in this browser, or the computer's setting
import { useSyncExternalStore } from "react";
import { THEME_KEY } from "./theme-script";

export const THEMES = [
  { id: "light", label: "Light", icon: "sun" },
  { id: "dark", label: "Dark", icon: "moon" },
] as const;
export type Theme = (typeof THEMES)[number]["id"];

const read = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");

export function setTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private windows may refuse: it still applies until the page is closed
  }
}

export const toggleTheme = () => setTheme(read() === "dark" ? "light" : "dark");

/** The theme showing now; undefined until the page has loaded */
export function useTheme(): Theme | undefined {
  return useSyncExternalStore(
    (changed) => {
      const watcher = new MutationObserver(changed);
      watcher.observe(document.documentElement, { attributeFilter: ["class"] });
      return () => watcher.disconnect();
    },
    read,
    () => undefined,
  );
}
