// The top of every page: its name, and one line about it
import type { ReactNode } from "react";
import styles from "./page-title.module.css";

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={styles.title}>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
