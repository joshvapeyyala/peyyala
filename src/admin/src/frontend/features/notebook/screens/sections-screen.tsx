// The Notebook's front page: one card per section
import Link from "next/link";
import { sectionHref } from "../../../components/frame/nav";
import { Icon } from "../../../components/ui/icon";
import { PageTitle } from "../../../components/ui/page-title";
import { sections } from "../sections";
import styles from "./sections-screen.module.css";

type Summary = { counts: { count: number; label: string }[]; last?: { emoji: string; name: string } };

/** summaries: by section id. A section without one still gets its card. */
export function SectionsScreen({ summaries }: { summaries: Record<string, Summary> }) {
  return (
    <>
      <PageTitle title="Sections">Everything in the Notebook. Start the day on Home.</PageTitle>
      <ul className={styles.cards}>
        {sections.map((section) => {
          const { counts = [], last } = summaries[section.id] ?? {};
          return (
            <li key={section.id}>
              <Link href={sectionHref("/notebook", section)} className={styles.card}>
                <div className={styles.head}>
                  <span className={styles.icon}>
                    <Icon name={section.icon} size={20} />
                  </span>
                  <h2>{section.name}</h2>
                  <p>{section.about}</p>
                </div>
                <div className={styles.counts}>
                  {counts.map(({ count, label }) => (
                    <span key={label}>
                      <b>{count}</b> {label}
                    </span>
                  ))}
                </div>
                <div className={styles.inside}>
                  {section.inside.map((name) => (
                    <span key={name}>{name}</span>
                  ))}
                </div>
                {last && (
                  <p className={styles.last}>
                    Last opened <span aria-hidden="true">{last.emoji}</span> <b>{last.name}</b>
                  </p>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
