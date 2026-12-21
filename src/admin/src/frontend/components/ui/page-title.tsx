// The top of every page: its name, one line about it, and its buttons
import type { ReactNode } from "react";
import styles from "./page-title.module.css";

export function PageTitle({ title, action, children }: { title: string; action?: ReactNode; children?: ReactNode }) {
  return (
    <div className={styles.title}>
      <div>
        <h1>{title}</h1>
        {children && <div className={styles.about}>{children}</div>}
      </div>
      {action && <span className={styles.action}>{action}</span>}
    </div>
  );
}
