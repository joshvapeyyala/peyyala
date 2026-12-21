// A bar split by how you did. The numbers are said in words beside it.
import styles from "./result-bar.module.css";

const PARTS = ["knew", "due", "miss", "skip"] as const;

export function ResultBar({ counts }: { counts: { all: number } & Partial<Record<(typeof PARTS)[number], number>> }) {
  return (
    <span className={styles.bar} aria-hidden="true">
      {PARTS.map((part) => Boolean(counts[part]) && <i key={part} className={styles[part]} style={{ width: `${(100 * counts[part]!) / counts.all}%` }} />)}
    </span>
  );
}
