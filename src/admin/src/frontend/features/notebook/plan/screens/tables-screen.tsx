// What a plan needs to remember: its tables, group by group
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { AddToTables, EditTableGroups } from "../components/table-forms";
import { itemOf } from "../features";
import { planHref, tableHref } from "../links";
import { statusOf, type Plan } from "../plan";
import type { TableGroup } from "../tables";
import styles from "./tables-screen.module.css";

/** How far Tables has got */
export type TableCounts = { tables: number; columns: number; links: number; live: number };

/** Not a real group: tables in none */
const OTHER = "other";

export function TablesScreen({ plan, groups, counts }: { plan: Plan; groups: TableGroup[]; counts: TableCounts }) {
  const { id, slug, name } = plan;
  const place = { id, slug };
  const real = groups.filter((group) => group.id !== OTHER);
  const numbers = [
    { name: "Tables", count: counts.tables, of: "kinds of thing it keeps" },
    { name: "Columns", count: counts.columns, of: "across every table" },
    { name: "Links", count: counts.links, of: "columns pointing to another table" },
    { name: "Live", count: counts.live, of: `of ${counts.tables} tables` },
  ];
  const actions = (
    <>
      <EditTableGroups plan={place} groups={real} />
      <AddToTables plan={place} groups={real} first={!groups.length} />
    </>
  );
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "Tables" }]} />
      <PageTitle title="Tables">
        What {name} needs to remember: a table for each kind of thing, and a row for each one of them. Name tables in lowercase. Every table has a key, usually id, and a column that holds another table&apos;s key points to it.
      </PageTitle>
      <Counts counts={numbers} />
      <ActionLine actions={actions}>{plural(counts.tables, "table")}</ActionLine>
      {groups.length ? (
        groups.map((group) => (
          <Section key={group.id} id={group.id} title={group.name} aside={plural(group.tables.length, "table")}>
            {group.hint && <p className={styles.hint}>{group.hint}</p>}
            {group.tables.length ? (
              <ul className={styles.cards}>
                {group.tables.map((table) => {
                  const status = statusOf(table.live);
                  return (
                    <li key={table.id} data-item={itemOf(id, table.id)}>
                      <Link href={tableHref(slug, table.name)} className={styles.card}>
                        <h3>{table.name}</h3>
                        <small>
                          {plural(table.columns, "column")}
                          {table.keys.length > 0 && ` · key ${table.keys.join(", ")}`}
                        </small>
                        <p>{table.about ?? "What one row is isn't written yet."}</p>
                        <footer>
                          <Pill tone={status.tone}>{status.name}</Pill>
                          {table.pointsTo.length > 0 && <span>points to {table.pointsTo.join(", ")}</span>}
                        </footer>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Empty>No tables in {group.name} yet.</Empty>
            )}
          </Section>
        ))
      ) : (
        <Empty>No tables yet. Add a group first, like Auth or Notebook, then a table for each kind of thing it keeps.</Empty>
      )}
    </>
  );
}
