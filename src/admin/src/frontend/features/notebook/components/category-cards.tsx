// A card for each category: how far you've got, and the topics in it
import Link from "next/link";
import { Empty } from "../../../components/ui/section";
import type { Tone } from "../../../components/ui/pill";
import styles from "./category-cards.module.css";
import { StateDot } from "./state-dot";

type Topic = { id: string; name: string; href: string; state: { name: string; tone: Tone }; /** At the end of its line */ text: string; /** Shown in amber */ needsYou: boolean };
export type CategoryCard = { id: string; name: string; hint: string | null; href: string; done: number; topics: Topic[] };

/** done: what being done is called, e.g. "written". items: what's in them, e.g. "workflows". max: how many each shows; the rest are on its page. */
export function CategoryCards({ categories, done: doneWord, items = "topics", max = Infinity }: { categories: CategoryCard[]; done: string; items?: string; max?: number }) {
  return (
    <ul className={styles.cards}>
      {categories.map(({ id, name, hint, href, done, topics }) => (
        <li key={id} className={styles.card} data-item={id}>
          <header>
            <h3>
              <Link href={href}>{name}</Link>
            </h3>
            {topics.length > 0 && (
              <span>
                {done} of {topics.length} {doneWord}
              </span>
            )}
          </header>
          {hint && <p>{hint}</p>}
          <progress value={done} max={topics.length || 1} aria-label={`${items[0].toUpperCase()}${items.slice(1)} ${doneWord} in ${name}`} />
          {topics.length ? (
            <ul>
              {topics.slice(0, max).map((topic) => (
                <li key={topic.id} data-item={topic.id}>
                  <Link href={topic.href}>
                    <StateDot state={topic.state} />
                    <span>{topic.name}</span>
                    <small className={topic.needsYou ? styles.needsYou : undefined}>{topic.text}</small>
                  </Link>
                </li>
              ))}
              {topics.length > max && (
                <li className={styles.more}>
                  <Link href={href}>And {topics.length - max} more</Link>
                </li>
              )}
            </ul>
          ) : (
            <Empty>No {items} yet.</Empty>
          )}
        </li>
      ))}
    </ul>
  );
}
