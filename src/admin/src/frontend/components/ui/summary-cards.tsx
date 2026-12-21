// The cards at the top of a section's overview: a number, what it counts, and
// what still needs you
import Link from "next/link";
import styles from "./summary-cards.module.css";

export type SummaryCard = { name: string; href: string; count: number; of: string; /** Shown in amber, instead of the green line */ needsYou?: string | false | null; fine: string };

export function SummaryCards({ cards }: { cards: SummaryCard[] }) {
  return (
    <div className={styles.cards}>
      {cards.map(({ name, href, count, of, needsYou, fine }) => (
        <Link key={name} href={href}>
          <h2>{name}</h2>
          <p>
            <b>{count}</b> {of}
          </p>
          <small className={needsYou ? styles.needsYou : undefined}>{needsYou || fine}</small>
        </Link>
      ))}
    </div>
  );
}
