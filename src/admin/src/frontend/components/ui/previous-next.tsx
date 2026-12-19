// At the end of a page: the ones beside it
import Link from "next/link";
import styles from "./previous-next.module.css";

type Place = { name: string; href: string };

export function PreviousNext({ previous, next }: { previous?: Place; next?: Place }) {
  if (!previous && !next) return null;
  return (
    <nav className={styles.places} aria-label="Previous and next">
      {previous && (
        <Link href={previous.href}>
          <small>← Previous</small>
          {previous.name}
        </Link>
      )}
      {next && (
        <Link href={next.href} className={styles.next}>
          <small>Next →</small>
          {next.name}
        </Link>
      )}
    </nav>
  );
}
