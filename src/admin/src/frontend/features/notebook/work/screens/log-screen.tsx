// The log by month, newest first; and one month on its own
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { PageTitle } from "../../../../components/ui/page-title";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty, Section } from "../../../../components/ui/section";
import { formatMonth, plural } from "../../../../lib/format";
import type { Choices } from "../choices";
import { AddEntry } from "../components/entry-forms";
import { EntryRows, type EntryLine } from "../components/entry-rows";
import { monthHref, todoHref } from "../links";
import styles from "./log-screen.module.css";

type Month = { month: string; entries: EntryLine[] };

/** How many to-dos without a why are named */
const NAMED = 3;

const beside = (found?: Month) => found && { name: formatMonth(found.month), href: monthHref(found.month) };

export function LogScreen({ months, withoutWhy, choices }: { months: Month[]; choices: Choices; withoutWhy: { no: number; title: string }[] }) {
  return (
    <>
      <PageTitle title="Log">What you did, why, and what else you looked at. Newest first.</PageTitle>
      <ActionLine actions={<AddEntry choices={choices} />}>{plural(months.reduce((sum, { entries }) => sum + entries.length, 0), "entry", "entries")}</ActionLine>
      {withoutWhy.length > 0 && (
        <p className={styles.nudge}>
          {plural(withoutWhy.length, "to-do")} done without a why:{" "}
          {withoutWhy.slice(0, NAMED).map(({ no, title }, i) => (
            <span key={no}>
              {i > 0 && ", "}
              <Link href={todoHref(no)}>{title}</Link>
            </span>
          ))}
          {withoutWhy.length > NAMED && "…"}
        </p>
      )}
      {months.map(({ month, entries }) => (
        <Section key={month} title={formatMonth(month)} href={monthHref(month)} aside={plural(entries.length, "entry", "entries")}>
          <EntryRows entries={entries} />
        </Section>
      ))}
      {!months.length && <Empty>Nothing in the log yet.</Empty>}
    </>
  );
}

/** months: newest first, so the month before is the next in the list */
export function LogMonthScreen({ months, index }: { months: Month[]; index: number }) {
  const { month, entries } = months[index];
  return (
    <>
      <Trail steps={[{ name: formatMonth(month) }]} />
      <PageTitle title={formatMonth(month)}>What you did this month, newest first.</PageTitle>
      <EntryRows entries={entries} />
      <PreviousNext previous={beside(months[index + 1])} next={beside(months[index - 1])} />
    </>
  );
}
