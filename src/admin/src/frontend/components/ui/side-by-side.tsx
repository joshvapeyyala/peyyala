// Two parts of a page beside each other, the first one wider. On a phone, one under the other.
import type { ReactNode } from "react";
import styles from "./side-by-side.module.css";

export function SideBySide({ children }: { children: ReactNode }) {
  return <div className={styles.two}>{children}</div>;
}
