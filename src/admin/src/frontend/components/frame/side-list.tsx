"use client";

// The pages of the section you're in, beside the page. On a computer it's
// folded to one button, and opens when you point at it or Tab into it. On a
// phone it's a row above the page.
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Icon } from "../ui/icon";
import { findPlace, sectionHref, type NavSection } from "./nav";
import styles from "./side-list.module.css";

export function WithSideList({ base, sections, children }: { base: string; sections: NavSection[]; children: ReactNode }) {
  const { section, page } = findPlace(base, sections, usePathname());
  // Nothing to list: the page gets the whole width
  if (!section || section.pages.length < 2) return children;

  return (
    <div className={styles.layout}>
      <nav className={styles.list} aria-label={`${section.name} pages`}>
        <span className={styles.folded} aria-hidden="true">
          <Icon name="menu" size={20} />
        </span>
        <div className={styles.inside}>
          <Link href={base} className={styles.section} title="All sections">
            <span>
              <Icon name={section.icon} size={18} />
            </span>
            <small>Section</small>
            <b>{section.name}</b>
          </Link>
          {section.pages.map((item) => (
            <Link key={item.id} href={sectionHref(base, section, item)} className={styles.page} aria-current={item === page ? "page" : undefined}>
              {item.name}
            </Link>
          ))}
        </div>
      </nav>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
