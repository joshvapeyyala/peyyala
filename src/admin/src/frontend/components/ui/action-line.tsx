// The line over a page's parts: a few facts on the left, its Edit and Add at the end.
// A page's only Edit and Add buttons go here, never beside its parts.
import type { ReactNode } from "react";
import styles from "./action-line.module.css";

export function ActionLine({ actions, children }: { actions: ReactNode; children?: ReactNode }) {
  return (
    <div className={styles.line}>
      {children}
      <div className={styles.actions}>{actions}</div>
    </div>
  );
}
