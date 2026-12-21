"use client";

// A button that opens a pop-up with a form, made from a list of fields
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { ApiResult } from "@peyyala/api/response";
import { Button } from "./button";
import { Fields, type Field } from "./fields";
import styles from "./form-button.module.css";
import { Icon } from "./icon";

type FormButtonProps = {
  look?: "main" | "plain" | "small";
  /** What's on the button */
  children: ReactNode;
  /** For the button, when its words aren't enough: "Edit the steps" */
  label?: string;
  title: string;
  /** A line under the title */
  about?: string;
  fields: Field[];
  /** The Save button's words */
  action?: string;
  save: (form: FormData) => Promise<ApiResult>;
  remove?: { name: string; run: () => void };
};

const written = (form: HTMLFormElement) => JSON.stringify([...new FormData(form)]);

export function FormButton({ look, children, label, ...popUp }: FormButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button look={look} aria-label={label} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {children}
      </Button>
      {/* Not inside the page's parts: their styles would reach it */}
      {open && createPortal(<PopUp {...popUp} close={() => setOpen(false)} />, document.body)}
    </>
  );
}

/** What a pop-up shows and does: the same for a button's and for one opened another way */
export type PopUpForm = Omit<FormButtonProps, "look" | "children" | "label">;
type PopUpProps = PopUpForm & { close: () => void };

/** The pop-up alone, for something that isn't a button, like a part in a drawing. Put it in document.body. */
export function PopUp({ title, about, fields, action = "Save", save, remove, close }: PopUpProps) {
  const root = useRef<HTMLDialogElement>(null);
  /** What was in it when it opened */
  const start = useRef("");
  const [changed, setChanged] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<{ message: string; field?: string }>();

  useEffect(() => {
    const dialog = root.current!;
    if (dialog.open) return;
    dialog.showModal();
    const form = dialog.querySelector("form")!;
    start.current = written(form);
    form.querySelector<HTMLElement>("input, textarea, select")?.focus();
  }, []);

  async function submit(form: HTMLFormElement) {
    setSaving(true);
    const answer = await save(new FormData(form));
    if (!answer.hasError) return form.closest("dialog")?.close();
    setSaving(false);
    const field = typeof answer.error.field === "string" ? answer.error.field.split(".")[0] : undefined;
    setProblem({ message: answer.error.message, field });
    form.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
  }

  return (
    <dialog
      ref={root}
      className={styles.dialog}
      aria-label={title}
      onClose={close}
      // Escape or a click outside would lose what you wrote
      onCancel={(event) => changed && event.preventDefault()}
      onPointerDown={(event) => event.target === event.currentTarget && !changed && event.currentTarget.close()}
    >
      <form
        noValidate
        onInput={(event) => setChanged(written(event.currentTarget) !== start.current)}
        onSubmit={(event) => {
          event.preventDefault();
          void submit(event.currentTarget);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) event.currentTarget.requestSubmit();
          // Chrome doesn't always ask (onCancel) before Escape closes it
          if (event.key === "Escape" && changed) event.preventDefault();
        }}
      >
        <header>
          <h2>{title}</h2>
          {about && <p>{about}</p>}
          <button type="button" className={styles.close} aria-label="Close" onClick={(event) => event.currentTarget.closest("dialog")?.close()}>
            <Icon name="close" />
          </button>
        </header>
        <div className={styles.body}>
          <Fields fields={fields} problem={problem} />
        </div>
        <footer>
          {remove && (
            <Button
              look="danger"
              disabled={saving}
              onClick={(event) => {
                event.currentTarget.closest("dialog")?.close();
                remove.run();
              }}
            >
              {remove.name}
            </Button>
          )}
          <span className={problem ? styles.problem : styles.changed} role="status">
            {problem?.message ?? (changed && "Unsaved changes")}
          </span>
          <Button onClick={(event) => event.currentTarget.closest("dialog")?.close()}>{changed ? "Discard" : "Cancel"}</Button>
          <Button type="submit" look="main" disabled={saving}>
            {saving ? "Saving…" : action}
          </Button>
        </footer>
      </form>
    </dialog>
  );
}
