"use client";

// A long page, with links to its parts beside it. The part you're reading is marked.
import { useEffect, useState, type ReactNode } from "react";
import styles from "./on-this-page.module.css";

/** parts: the ids and titles of the Sections inside */
export function OnThisPage({ parts, children }: { parts: { id: string; title: string }[]; children: ReactNode }) {
  const [reading, setReading] = useState<string | undefined>(parts[0]?.id);
  const ids = parts.map(({ id }) => id).join(" ");

  useEffect(() => {
    const sections = ids.split(" ").flatMap((id) => document.getElementById(id) ?? []);
    function mark() {
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const passed = sections.filter((section) => section.getBoundingClientRect().top < 160);
      setReading((atEnd ? sections.at(-1) : (passed.at(-1) ?? sections[0]))?.id);
    }
    mark();
    window.addEventListener("scroll", mark, { passive: true });
    return () => window.removeEventListener("scroll", mark);
  }, [ids]);

  return (
    <div className={styles.layout}>
      <article>{children}</article>
      <nav className={styles.parts} aria-label="On this page">
        <b>On this page</b>
        {parts.map(({ id, title }) => (
          <a key={id} href={`#${id}`} aria-current={id === reading ? "true" : undefined}>
            {title}
          </a>
        ))}
      </nav>
    </div>
  );
}
