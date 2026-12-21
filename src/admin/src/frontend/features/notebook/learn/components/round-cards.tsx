// The rounds you can start, a card each. Today's comes first, and stands out.
import Link from "next/link";
import { plural } from "../../../../lib/format";
import { roundHref, type Only } from "../links";
import { ROUND, type RoundId } from "../rounds";
import styles from "./round-cards.module.css";

export type Rounds = { id: RoundId; /** How many questions it asks now */ count: number }[];

export function RoundCards({ rounds, only }: { rounds: Rounds; only?: Only }) {
  return (
    <ul className={styles.rounds}>
      {rounds.map(({ id, count }) => {
        const { name, about, none } = ROUND[id];
        return (
          <li key={id} className={count ? undefined : styles.nothing}>
            <h3>{count ? <Link href={roundHref(id, only)}>{name}</Link> : name}</h3>
            <p>{count ? about : none}</p>
            {count > 0 && <b aria-hidden="true">{plural(count, "question")} · Start ›</b>}
          </li>
        );
      })}
    </ul>
  );
}
