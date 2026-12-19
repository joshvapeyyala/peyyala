// A page that only says something: nothing here, or something broke
import type { ReactNode } from "react";
import styles from "./message.module.css";

export function Message({ title, children, action }: { title: string; children: ReactNode; action: ReactNode }) {
  return (
    <div className={styles.message}>
      <h1>{title}</h1>
      <p>{children}</p>
      {action}
    </div>
  );
}
