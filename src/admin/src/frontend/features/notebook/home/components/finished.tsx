// The quiet ending: what you finished this week
import Link from "next/link";
import { plural } from "../../../../lib/format";
import { statusHref, todoHref } from "../../work/links";
import styles from "./finished.module.css";

export type FinishedTodo = { id: string; no: number; title: string; /** It has something in the log */ logged: boolean };

const SHOWN = 6;

export function Finished({ todos }: { todos: FinishedTodo[] }) {
  const more = todos.length - SHOWN;
  const notLogged = todos.filter(({ logged }) => !logged).length;
  return (
    <section className={styles.finished}>
      <span className={styles.count} aria-hidden="true">
        {todos.length}
      </span>
      <div>
        <h2>Finished this week</h2>
        <ul>
          {todos.slice(0, SHOWN).map(({ id, no, title }) => (
            <li key={id}>
              <Link href={todoHref(no)}>{title}</Link>
            </li>
          ))}
          {more > 0 && (
            <li>
              <Link href={statusHref("done")} className={styles.more}>
                and {more} more
              </Link>
            </li>
          )}
        </ul>
        {notLogged > 0 && (
          <p>
            {plural(notLogged, "of them has", "of them have")} nothing in the log yet.{" "}
            <Link href="/notebook/work" className={styles.more}>
              See Work ›
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
