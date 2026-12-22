"use client";

// The pages of the section you're in, beside the page. On a computer it's
// folded to one button, and opens when you point at it or Tab into it. On a
// phone it's a row above the page.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "../ui/icon";
import { findPlace, sectionHref, type NavGroup, type NavSection } from "./nav";
import styles from "./side-list.module.css";

type SideListProps = { base: string; sections: NavSection[]; /** By the address of the page they're under */ groups?: Record<string, NavGroup[]>; /** What it's a list for, and where its name goes: all of them */ kind?: { name: string; all: string }; children: ReactNode };

export function WithSideList({ base, sections, groups = {}, kind = { name: "Section", all: "All sections" }, children }: SideListProps) {
  const pathname = usePathname();
  const { section, page, exact } = findPlace(base, sections, pathname);
  const [folded, setFolded] = useState<string[]>([]);
  const row = useRef<HTMLDivElement>(null);

  // On a phone the row starts at the page you're on, not at the first one
  useEffect(() => {
    const link = row.current?.querySelector<HTMLElement>(`.${styles.page}[aria-current]`);
    if (!row.current || !link) return;
    const [around, here] = [row.current.getBoundingClientRect(), link.getBoundingClientRect()];
    row.current.scrollLeft += here.left + here.width / 2 - (around.left + around.width / 2);
  }, [pathname]);

  // Nothing to list: the page gets the whole width
  if (!section || section.pages.length < 2) return children;

  return (
    <div className={styles.layout}>
      <nav className={styles.list} aria-label={`${section.name} pages`}>
        <span className={styles.folded} aria-hidden="true">
          <Icon name="menu" size={20} />
        </span>
        <div ref={row} className={styles.inside}>
          <Link href={base} className={styles.section} title={kind.all}>
            <span aria-hidden="true">{section.emoji ?? <Icon name={section.icon} size={18} />}</span>
            <small>{kind.name}</small>
            <b>{section.name}</b>
          </Link>
          {section.pages.map((item) => {
            const href = sectionHref(base, section, item);
            const under = groups[href];
            const open = !folded.includes(href);
            return (
              <div key={item.id} className={styles.item}>
                <Link href={href} className={styles.page} aria-current={item === page ? (exact ? "page" : "true") : undefined}>
                  {item.name}
                </Link>
                {under && (
                  <>
                    <button type="button" className={styles.fold} aria-expanded={open} aria-label={`What's in ${item.name}`} onClick={() => setFolded(open ? [...folded, href] : folded.filter((id) => id !== href))}>
                      <Icon name="open" size={14} />
                    </button>
                    {open && (
                      <div className={styles.groups}>
                        {under.map((group) => (
                          <Link key={group.href} href={group.href} aria-current={group.href === pathname ? "page" : undefined}>
                            {group.name}
                            <span>{group.count}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </nav>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
