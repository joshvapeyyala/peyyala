// Links to topics in Learn
import Link from "next/link";
import { topicHref } from "../learn/links";
import styles from "./topics.module.css";

export type TopicLink = { id: string; name: string };

export function Topics({ topics }: { topics: TopicLink[] }) {
  return (
    <ul className={styles.topics}>
      {topics.map(({ id, name }) => (
        <li key={id} data-item={id}>
          <Link href={topicHref(id)}>{name}</Link>
        </li>
      ))}
    </ul>
  );
}
