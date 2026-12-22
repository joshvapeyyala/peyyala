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
  /** A small word over the title, like "Editing" */
  kicker?: string;
  title: string;
  /** A line under the title */
  about?: string;
  fields: Field[];
  /** A hint under the boxes */
  after?: string;
  /** The Save button's words */
  action?: string;
  save: (form: FormData) => Promise<ApiResult>;
  remove?: { name: string; run: () => void };
};

const written = (form: HTMLFormElement) => JSON.stringify([...new FormData(form)]);

export function FormButton({ look, children, label, ...popUp }: FormButtonProps & Pick<PopUpForm, "tabs" | "pick">) {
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
export type PopUpForm = Omit<FormButtonProps, "look" | "children" | "label"> & {
  /** Other forms it can switch to, as tabs under the title: "Feature | Area". The first is this one. */
  tabs?: { name: string; form: Form; /** Its heading in the list */ group?: string; /** Its data-item, so a deleted one leaves the list */ item?: string }[];
  /** Many forms: a list with this label, instead of tabs */
  pick?: string;
};
/** One form on its own */
export type Form = Omit<PopUpForm, "tabs" | "pick">;
type PopUpProps = PopUpForm & { close: () => void };

/** The pop-up alone, for something that isn't a button, like a part in a drawing. Put it in document.body. */
export function PopUp({ tabs, pick, close, ...first }: PopUpProps) {
  const [tab, setTab] = useState(0);
  const { kicker, title, about, fields, after, action = "Save", save, remove } = tabs?.[tab]?.form ?? first;
  const root = useRef<HTMLDialogElement>(null);
  /** What was in it when it opened */
  const start = useRef("");
  /** With tabs: the first tab's height, kept so a shorter tab doesn't make it jump */
  const height = useRef(0);
  const [changed, setChanged] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<{ message: string; field?: string }>();

  useEffect(() => {
    const dialog = root.current!;
    if (!dialog.open) dialog.showModal();
  }, []);

  const tabbed = Boolean(tabs) && !pick;
  // On opening, and on each tab: a fresh form
  useEffect(() => {
    const form = root.current!.querySelector("form")!;
    start.current = written(form);
    if (tabbed) {
      height.current ||= form.offsetHeight;
      form.style.minHeight = `${height.current}px`;
    }
    // Picking from the list keeps you on the list
    if (!pick || !tab) form.querySelector<HTMLElement>(`.${styles.body} :is(input, textarea, select)`)?.focus();
  }, [tab, tabbed, pick]);

  function show(index: number) {
    setTab(index);
    setChanged(false);
    setProblem(undefined);
  }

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
        key={tab}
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
          {kicker && <small className={styles.kicker}>{kicker}</small>}
          <h2>{title}</h2>
          {about && <p>{about}</p>}
          <button type="button" className={styles.close} aria-label="Close" onClick={(event) => event.currentTarget.closest("dialog")?.close()}>
            <Icon name="close" />
          </button>
        </header>
        {tabs && pick && (
          <label className={styles.pick}>
            <span>{pick}</span>
            {/* Not while there are changes: they would be lost */}
            <select value={tab} disabled={changed || saving} title={changed ? "Save or discard your changes first" : undefined} onChange={(event) => show(Number(event.target.value))}>
              {[...new Set(tabs.map(({ group }) => group))].map((group) => {
                const options = tabs.map(({ name, group: its, item }, index) => its === group && <option key={index} value={index} data-item={item}>{name}</option>);
                return group ? <optgroup key={group} label={group}>{options}</optgroup> : options;
              })}
            </select>
          </label>
        )}
        {tabs && !pick && (
          <div className={styles.tabs} role="tablist">
            {tabs.map(({ name }, index) => (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={index === tab}
                onClick={() => show(index)}
              >
                {name}
              </button>
            ))}
          </div>
        )}
        <div className={styles.body}>
          <Fields fields={fields} problem={problem} />
          {after && <p className={styles.after}>{after}</p>}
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
          <div className={styles.answers}>
            <Button onClick={(event) => event.currentTarget.closest("dialog")?.close()}>{changed ? "Discard" : "Cancel"}</Button>
            <Button type="submit" look="main" disabled={saving}>
              {saving ? "Saving…" : action}
            </Button>
          </div>
        </footer>
      </form>
    </dialog>
  );
}
