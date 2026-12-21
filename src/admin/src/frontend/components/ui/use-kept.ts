// A choice this browser remembers between visits, like how a list is shown
import { useSyncExternalStore } from "react";

const EVENT = "peyyala-kept";

const never = () => () => {};

/** The choice, a way to change it, and whether it's known yet: on the server it isn't, so a page can wait rather than flash the first choice */

export function useKept<T extends string>(key: string, choices: readonly T[]) {
  const value = useSyncExternalStore(
    (changed) => {
      window.addEventListener(EVENT, changed);
      window.addEventListener("storage", changed);
      return () => {
        window.removeEventListener(EVENT, changed);
        window.removeEventListener("storage", changed);
      };
    },
    () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
  const known = useSyncExternalStore(never, () => true, () => false);
  const kept = choices.find((choice) => choice === value) ?? choices[0];

  function keep(choice: T) {
    try {
      localStorage.setItem(key, choice);
    } catch {
      // Private windows may refuse: it's just not remembered
    }
    window.dispatchEvent(new Event(EVENT));
  }

  return [kept, keep, known] as const;
}
