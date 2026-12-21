// A part of a page: its heading, a few words beside it, and what's in it
import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./section.module.css";

type SectionProps = { title: string; /** Where the heading goes */ href?: string; aside?: ReactNode; /** A button at the end of the line */ action?: ReactNode; /** For "On this page" */ id?: string; children: ReactNode };

export function Section({ title, href, aside, action, id, children }: SectionProps) {
  return (
    <section id={id} className={styles.section}>
      <header>
        <h2>{href ? <Link href={href}>{title}</Link> : title}</h2>
        {aside}
        {action && <div className={styles.action}>{action}</div>}
      </header>
      {children}
    </section>
  );
}

/** What a part says when there's nothing in it */
export function Empty({ children }: { children: ReactNode }) {
  return <p className={styles.empty}>{children}</p>;
}
