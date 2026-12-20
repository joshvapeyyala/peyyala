"use client";

// The note at the bottom of the screen after a save, with Undo.
//
// A delete waits until the note goes: the item is hidden at once, and Undo
// means the delete is never sent.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ApiResult } from "@peyyala/api/response";
import styles from "./notice.module.css";

const SHOWN_MS = 7000;

type Notice = { text: string; bad?: boolean; undo?: () => void };
type Removal = { /** Its id. Anything with data-item set to it is hidden. */ item: string; text: string; remove: () => Promise<ApiResult>; /** After Undo */ back?: () => void };

const Notices = createContext<{ say: (notice: Notice) => void; removeSoon: (removal: Removal) => void }>({ say: () => {}, removeSoon: () => {} });
export const useNotice = () => useContext(Notices);

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice>();
  const [held, setHeld] = useState(false);
  const [hidden, setHidden] = useState<string[]>([]);
  const waiting = useRef<Removal>(undefined);

  const show = useCallback((item: string) => setHidden((items) => items.filter((id) => id !== item)), []);

  /** Sends the delete that's waiting, if there is one */
  const sendWaiting = useCallback(async () => {
    const removal = waiting.current;
    waiting.current = undefined;
    if (!removal) return;
    const answer = await removal.remove();
    if (!answer.hasError) return;
    show(removal.item);
    setNotice({ text: answer.error.message, bad: true });
  }, [show]);

  const say = useCallback(
    (next: Notice) => {
      setNotice(next);
      void sendWaiting();
    },
    [sendWaiting],
  );

  const removeSoon = useCallback(
    (removal: Removal) => {
      void sendWaiting();
      waiting.current = removal;
      setHidden((items) => [...items, removal.item]);
      setNotice({
        text: removal.text,
        undo: () => {
          waiting.current = undefined;
          show(removal.item);
          removal.back?.();
        },
      });
    },
    [sendWaiting, show],
  );

  // It goes by itself, but not while you're pointing at it or tabbing to it
  useEffect(() => {
    if (!notice || held) return;
    const timer = setTimeout(() => {
      setNotice(undefined);
      void sendWaiting();
    }, SHOWN_MS);
    return () => clearTimeout(timer);
  }, [notice, held, sendWaiting]);

  // Closing the tab: there's no Undo any more, so the delete goes now
  useEffect(() => {
    const leave = () => void sendWaiting();
    window.addEventListener("pagehide", leave);
    return () => window.removeEventListener("pagehide", leave);
  }, [sendWaiting]);

  const value = useMemo(() => ({ say, removeSoon }), [say, removeSoon]);

  return (
    <Notices value={value}>
      {children}
      {hidden.length > 0 && <style>{`${hidden.map((id) => `[data-item="${id}"]`).join()} { display: none !important; }`}</style>}
      <div className={styles.place} role="status">
        {notice && (
          <div
            className={`${styles.notice} ${notice.bad ? styles.bad : ""}`}
            onPointerEnter={() => setHeld(true)}
            onPointerLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
          >
            <span>{notice.text}</span>
            {notice.undo && (
              <button
                type="button"
                onClick={() => {
                  setNotice(undefined);
                  setHeld(false);
                  notice.undo?.();
                }}
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>
    </Notices>
  );
}
