// A word in a coloured pill: how urgent something is, or where it stands
import type { ReactNode } from "react";
import styles from "./pill.module.css";

export type Tone = "plain" | "good" | "warn" | "bad" | "info";

export function Pill({ tone = "plain", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`${styles.pill} ${styles[tone]}`}>{children}</span>;
}
