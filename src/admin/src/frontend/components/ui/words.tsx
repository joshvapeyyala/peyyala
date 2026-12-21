// Something you wrote, as a paragraph that keeps its line breaks
import styles from "./words.module.css";

export function Words({ children }: { children: string }) {
  return <p className={styles.words}>{children}</p>;
}
