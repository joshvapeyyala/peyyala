"use client";

// A list whose lines only read: clicking one opens its details, and Edit is in
// there. Put the list inside Opens, and an OpenButton in each line.
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Cells, Details, detailsStyles, Part } from "./details";
import type { Form } from "./form-button";
import styles from "./opens.module.css";
import { Pill } from "./pill";
import { usePopUps } from "./use-pop-ups";

export type Opened = {
  id: string;
  /** What kind of thing it is */
  kicker: string;
  name: string;
  status?: { name: string; tone: ComponentProps<typeof Pill>["tone"] };
  /** What it's for, in a sentence */
  lead?: string | null;
  /** What's still missing */
  toFinish?: string[];
  cells?: ComponentProps<typeof Cells>["cells"];
  /** The rest, each under its name. none: what it says when it's empty; without it, it's left out. */
  parts?: { title: string; body: ReactNode; none?: string }[];
  /** Edit's pop-up */
  edit: Form;
};

const OpenContext = createContext<(id: string) => void>(() => {});

/** items: in the order they're shown, for Previous and Next */
export function Opens({ items, children }: { items: Opened[]; children: ReactNode }) {
  const find = (id?: string) => items.find((item) => item.id === id);
  const { shown, showDetails, closeDetails, showForm, markDone, form } = usePopUps((id) => Boolean(find(id)));
  const item = find(shown);

  function edit({ id, edit: { remove, ...rest } }: Opened) {
    const run = () => {
      markDone();
      remove?.run();
    };
    showForm({ ...rest, remove: remove && { ...remove, run } }, id);
  }

  const at = item ? items.indexOf(item) : -1;
  const step = (other?: Opened) => other && { name: other.name, go: () => showDetails(other.id) };
  return (
    <OpenContext value={showDetails}>
      {children}
      {item &&
        createPortal(
          <Details
            key={item.id}
            label={item.name}
            kicker={item.kicker}
            title={
              <>
                <span>{item.name}</span>
                {item.status && <Pill tone={item.status.tone}>{item.status.name}</Pill>}
              </>
            }
            steps={{ at: at + 1, of: items.length, previous: step(items[at - 1]), next: step(items[at + 1]) }}
            edit={() => edit(item)}
            close={() => closeDetails(item.id)}
          >
            {item.lead && <p className={detailsStyles.lead}>{item.lead}</p>}
            {Boolean(item.toFinish?.length) && (
              <p className={detailsStyles.todo}>
                <b>To finish:</b> {item.toFinish!.join(", ")}.
              </p>
            )}
            {item.cells && <Cells cells={item.cells} />}
            {item.parts
              ?.filter(({ body, none }) => body || none)
              .map(({ title, body, none }) => (
                <Part key={title} title={title}>
                  {body ? <div className={detailsStyles.note}>{body}</div> : <p className={detailsStyles.none}>{none}</p>}
                </Part>
              ))}
          </Details>,
          document.body,
        )}
      {form}
    </OpenContext>
  );
}

/** A line's name. The whole line opens it: the line has to be position: relative. */
export function OpenButton({ id, children }: { id: string; children: ReactNode }) {
  const open = useContext(OpenContext);
  return (
    <button type="button" className={styles.open} aria-haspopup="dialog" onClick={() => open(id)}>
      {children}
    </button>
  );
}
