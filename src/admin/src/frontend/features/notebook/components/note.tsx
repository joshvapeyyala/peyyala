"use client";

// Something you write in place. It saves by itself when you stop typing.
import { useCallback, useEffect, useRef, useState } from "react";
import { saveNote } from "@/backend/features/notebook/notes/actions";
import { send } from "../../../components/ui/use-save";
import styles from "./note.module.css";

const PAUSE_MS = 900;

type NoteProps = { /** Where it's kept: todo/<id>, or "focus" */ name: string; label: string; body: string; example: string; /** Looks like the page's text until you click it */ plain?: boolean };

export function Note({ name, label, body, example, plain }: NoteProps) {
  const [state, setState] = useState<{ said: string; bad?: boolean }>({ said: "" });
  const unsaved = useRef<string>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const save = useCallback(async () => {
    clearTimeout(timer.current);
    const text = unsaved.current;
    if (text === undefined) return;
    unsaved.current = undefined;
    const answer = await send(saveNote, { key: name, body: text });
    // Kept, so the next try sends it again, unless you've typed more since
    if (answer.hasError) unsaved.current ??= text;
    if (unsaved.current === undefined || answer.hasError) setState(answer.hasError ? { said: `Not saved. ${answer.error.message}`, bad: true } : { said: "Saved" });
  }, [name]);

  // Leaving the page or closing the tab doesn't wait for the pause
  useEffect(() => {
    const leave = () => void save();
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, [save]);

  return (
    <div className={plain ? styles.plain : styles.note}>
      <textarea
        aria-label={label}
        defaultValue={body}
        placeholder={example}
        rows={plain ? 1 : 3}
        onChange={(event) => {
          unsaved.current = event.target.value;
          setState({ said: "Saving…" });
          clearTimeout(timer.current);
          timer.current = setTimeout(save, PAUSE_MS);
        }}
        onBlur={save}
      />
      <small role="status" className={state.bad ? styles.bad : undefined}>
        {state.said}
      </small>
    </div>
  );
}
