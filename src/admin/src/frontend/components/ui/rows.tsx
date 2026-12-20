// A card with one line per item: maybe a code or day, its title and note, then
// whatever the list wants at the end
import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./rows.module.css";

export function Rows({ children }: { children: ReactNode }) {
  return <ul className={styles.rows}>{children}</ul>;
}

type RowProps = { code?: string; title: string; /** Left out when it has no page */ href?: string; /** To link to it on the page */ anchor?: string; note?: string | null; number?: number; /** Its id, so it can be hidden while a delete waits for Undo */ item?: string; children?: ReactNode };

export function Row({ code, title, href, anchor, note, number, item, children }: RowProps) {
  return (
    <li className={styles.row} data-item={item} id={anchor}>
      {number && <b className={styles.number}>{number}</b>}
      {code && <span className={styles.code}>{code}</span>}
      <div className={styles.text}>
        {href ? <Link href={href}>{title}</Link> : <b>{title}</b>}
        {note && <p>{note}</p>}
      </div>
      {children && <div className={styles.end}>{children}</div>}
    </li>
  );
}
