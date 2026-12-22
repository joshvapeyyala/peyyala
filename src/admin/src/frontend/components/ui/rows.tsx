// A card with one line per item: maybe a code or day, its title and note, then
// whatever the list wants at the end
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";
import { OpenButton } from "./opens";
import styles from "./rows.module.css";

export function Rows({ children }: { children: ReactNode }) {
  return <ul className={styles.rows}>{children}</ul>;
}

type RowProps = { code?: string; title: string; /** Left out when it has no page */ href?: string; /** The id of the details it opens, when the list is in Opens */ opens?: string; /** To link to it on the page */ anchor?: string; note?: string | null; number?: number; /** Its id, so it can be hidden while a delete waits for Undo */ item?: string; children?: ReactNode };

export function Row({ code, title, href, opens, anchor, note, number, item, children }: RowProps) {
  return (
    <li className={styles.row} data-item={item} id={anchor}>
      {number && <b className={styles.number}>{number}</b>}
      {code && <span className={styles.code}>{code}</span>}
      <div className={styles.text}>
        {href ? <Link href={href}>{title}</Link> : <b>{opens ? <OpenButton id={opens}>{title}</OpenButton> : title}</b>}
        {note && <p>{note}</p>}
      </div>
      {(children || opens) && (
        <div className={styles.end}>
          {children}
          {opens && <Icon name="open" />}
        </div>
      )}
    </li>
  );
}
