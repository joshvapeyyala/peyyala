// A card with one line per item: a code or day, its title and note, then
// whatever the list wants at the end
import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./rows.module.css";

export function Rows({ children }: { children: ReactNode }) {
  return <ul className={styles.rows}>{children}</ul>;
}

type RowProps = { code: string; title: string; href: string; note?: string; number?: number; children?: ReactNode };

export function Row({ code, title, href, note, number, children }: RowProps) {
  return (
    <li className={styles.row}>
      {number && <b className={styles.number}>{number}</b>}
      <span className={styles.code}>{code}</span>
      <div className={styles.text}>
        <Link href={href}>{title}</Link>
        {note && <p>{note}</p>}
      </div>
      {children && <div className={styles.end}>{children}</div>}
    </li>
  );
}
