// The Learn topics something is about. They become links when Learn is built.
import styles from "./topics.module.css";

export function Topics({ topics }: { topics: string[] }) {
  return (
    <ul className={styles.topics}>
      {topics.map((topic) => (
        <li key={topic}>{topic}</li>
      ))}
    </ul>
  );
}
