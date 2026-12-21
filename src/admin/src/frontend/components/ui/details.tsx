"use client";

// One thing, read first, in a pop-up: what it is, a box of facts, then the
// rest. Previous and Next step through its list; Edit is in the footer.
// Put it in document.body.
import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "./button";
import styles from "./details.module.css";
import { Icon, type IconName } from "./icon";

/** The parts inside, styled the same everywhere */
export { styles as detailsStyles };

type Step = { name: string; go: () => void };

type DetailsProps = {
  /** For screen readers */
  label: string;
  kicker: ReactNode;
  title: ReactNode;
  /** A line under the title, like its path */
  under?: ReactNode;
  children: ReactNode;
  /** Where it is in its list, for Previous and Next. Left out, there are none. */
  steps?: { at: number; of: number; previous?: Step; next?: Step };
  edit: () => void;
  close: () => void;
};

export function Details({ label, kicker, title, under, children, steps, edit, close }: DetailsProps) {
  const root = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!root.current?.open) root.current?.showModal();
  }, []);

  return (
    <dialog ref={root} className={styles.dialog} aria-label={label} onClose={close} onPointerDown={(event) => event.target === event.currentTarget && event.currentTarget.close()}>
      <header>
        <small className={styles.kicker}>{kicker}</small>
        <h2>{title}</h2>
        {under}
        <button type="button" className={styles.close} aria-label="Close" onClick={() => root.current?.close()}>
          <Icon name="close" />
        </button>
      </header>
      <div className={styles.body}>{children}</div>
      <footer>
        {steps && (
          <>
            <Button aria-label="Previous" title={steps.previous?.name} disabled={!steps.previous} onClick={steps.previous?.go}>
              <Icon name="back" />
            </Button>
            <Button aria-label="Next" title={steps.next?.name} disabled={!steps.next} onClick={steps.next?.go}>
              <Icon name="open" />
            </Button>
          </>
        )}
        <span className={styles.place}>{steps && `${steps.at} of ${steps.of}`}</span>
        <Button onClick={() => root.current?.close()}>Close</Button>
        <Button onClick={edit}>
          <Icon name="edit" /> Edit
        </Button>
      </footer>
    </dialog>
  );
}

/** Facts side by side, in one box */
export function Cells({ cells }: { cells: { name: string; icon: IconName; value: ReactNode }[] }) {
  return (
    <dl className={styles.cells}>
      {cells.map(({ name, icon, value }) => (
        <div key={name}>
          <dt>
            <Icon name={icon} size={13} /> {name}
          </dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A part further down, under a small heading */
export function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.part}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}
