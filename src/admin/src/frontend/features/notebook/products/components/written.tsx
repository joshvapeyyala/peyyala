// A section as you read it. What's [in square brackets] isn't known yet, so it stands out.
import { textToTerms } from "../../learn/topic-parts";
import type { Look } from "../topics";
import styles from "./written.module.css";

export function WithGaps({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\])/).map((part, i) => (i % 2 ? <mark key={i} className={styles.gap}>{part.slice(1, -1)}</mark> : part));
}

const linesOf = (text: string) => text.split("\n").filter((line) => line.trim());

export function Written({ look = "words", text }: { look?: Look; text: string }) {
  if (look === "terms") {
    return (
      <dl className={styles.terms}>
        {textToTerms(text).map(({ term, meaning }, i) => (
          <div key={i}>
            <dt>
              <WithGaps text={term} />
            </dt>
            <dd>
              <WithGaps text={meaning} />
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  if (look === "words") {
    return (
      <p className={styles.words}>
        <WithGaps text={text} />
      </p>
    );
  }
  const List = look === "steps" ? "ol" : "ul";
  return (
    <List className={styles.list}>
      {linesOf(text).map((line, i) => (
        <li key={i}>
          <WithGaps text={line} />
        </li>
      ))}
    </List>
  );
}
