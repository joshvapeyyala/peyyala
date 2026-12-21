// A row of small cards at the top of a page, each a number and what it counts
import styles from "./counts.module.css";

export function Counts({ counts }: { counts: { name: string; count: number; /** After the name, e.g. "of 29" */ of?: string }[] }) {
  return (
    <div className={styles.counts}>
      {counts.map(({ name, count, of }) => (
        <p key={name}>
          <b>{count}</b> {name} {of && <small>{of}</small>}
        </p>
      ))}
    </div>
  );
}
