// One last look before building: what the plan doesn't say yet, step by step,
// each opening the exact thing to fix; then how much of it is live
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { AboutStep } from "../../../../components/ui/about-step";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { BUILDING, CHECK_LINKS, linesOf, type Building, type Check, type CheckCounts, type ColumnsToAdd } from "../check";
import { pages, planHref, tableHref } from "../links";
import type { Plan } from "../plan";
import styles from "./check-screen.module.css";

/** What this page is for, a line each */
const RULES = [
  { name: "Checks", says: "are things the plan doesn't say yet, or parts that don't fit together. None of them stop you building, but each is worth a second look." },
  { name: "Fix", says: "opens the exact thing to change." },
  { name: "Live", says: "means it's on the live site. Mark each thing live on its own page as you build it. This page only shows what's left." },
];

/** The first few still to do, then how many more */
const SHOWN = 3;

type CheckScreenProps = { plan: Plan; checks: Check[]; building: Building[]; columns: ColumnsToAdd; counts: CheckCounts };

export function CheckScreen({ plan, checks, building, columns, counts }: CheckScreenProps) {
  const { slug, name } = plan;
  /** The checks under the step their Fix opens, steps in the plan's order */
  const steps = pages.map((page) => ({ ...page, checks: checks.filter((check) => check.page === page.id) })).filter((step) => step.checks.length);
  const numbers = [
    { name: "To look at", count: counts.toLook, of: counts.toLook ? `in ${plural(steps.length, "step")}` : "nothing to fix" },
    { name: "Live", count: counts.live, of: `of ${counts.all} tables, APIs and jobs` },
    { name: "Still planned", count: counts.all - counts.live, of: counts.all - counts.live ? "to build" : "everything is live" },
    { name: "Ready for launch", count: counts.essentials.ready, of: `of ${counts.essentials.launch} essentials` },
  ];
  const left = building.filter(({ all }) => all);
  const none = building.filter(({ all }) => !all).map(({ page }) => BUILDING[page].name.toLowerCase().replace("apis", "APIs"));
  const columnCount = columns.reduce((sum, table) => sum + table.columns.length, 0);
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "Check" }]} />
      <PageTitle title="Check & build">{counts.toLook ? `${plural(counts.toLook, "thing")} to look at, then build it.` : counts.live === counts.all ? "Nothing to fix, and everything is live." : "Nothing to fix. Now build it."}</PageTitle>
      <AboutStep lead={`One last look before you build ${name}: anything the plan doesn't say yet, and how much of it is already live.`} rules={RULES} />
      <Counts counts={numbers} />

      <Section title="Checks">
        {steps.length ? (
          steps.map((step) => (
            <section key={step.id} className={styles.step}>
              <h3>
                {step.name} <em>{step.checks.reduce((sum, { items }) => sum + items.length, 0)}</em>
              </h3>
              <ul className={styles.list}>
                {step.checks.flatMap((check) => linesOf(slug, check)).map(({ key, says, href }) => (
                  <li key={key}>
                    <Link href={href}>
                      <span>{says}</span>
                      <b>Fix ›</b>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))
        ) : (
          <p className={styles.ready}>
            <b>✓ Nothing to fix.</b> The plan holds together: ready to build.
          </p>
        )}
      </Section>

      <Section title="Building">
        {left.length > 0 && (
          <ul className={styles.list}>
            {left.map(({ page, all, done, left: names }) => {
              const { name: part, one, many, word } = BUILDING[page];
              return (
                <li key={page}>
                  <Link href={CHECK_LINKS[page](slug)} className={styles.build}>
                    <span className={styles.part}>
                      <b>{part}</b>
                      <small>
                        {done} of {plural(all, one, many)} {word}
                      </small>
                    </span>
                    <span className={styles.bar} aria-hidden="true">
                      <i style={{ width: `${Math.round((100 * done) / all)}%` }} />
                    </span>
                    <span className={styles.left}>
                      {names.length ? (
                        <>
                          <em>Still to do:</em> {names.slice(0, SHOWN).join(", ")}
                          {names.length > SHOWN && ` and ${names.length - SHOWN} more`}
                        </>
                      ) : (
                        <strong>✓ All {word}</strong>
                      )}
                    </span>
                    <i className={styles.go} aria-hidden="true">
                      ›
                    </i>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {none.length > 0 && <p className={styles.none}>No {none.length > 1 ? `${none.slice(0, -1).join(", ")} or ${none.at(-1)}` : none[0]} in the plan yet.</p>}
        {columns.length > 0 && (
          <details className={styles.columns}>
            <summary>
              {plural(columnCount, "column")} still to add, in {plural(columns.length, "table")}
            </summary>
            {columns.map((table) => (
              <div key={table.name} className={styles.table}>
                <p>
                  <b>{table.name}</b> <em>{table.newTable ? "new table" : "add to the live table"}</em>
                  <Link href={tableHref(slug, table.name)}>Open {table.name} ›</Link>
                </p>
                <ul>
                  {table.columns.map((column) => (
                    <li key={column.id}>
                      <code>{column.name}</code> <span>{column.type}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </details>
        )}
      </Section>
    </>
  );
}
