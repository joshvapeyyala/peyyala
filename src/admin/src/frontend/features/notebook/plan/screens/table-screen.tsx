// One table: what one row is, what it points to, and its columns
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { PageTitle } from "../../../../components/ui/page-title";
import { Icon } from "../../../../components/ui/icon";
import { OpenButton } from "../../../../components/ui/opens";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { OpenColumns } from "../components/opened";
import { AddColumn, EditTable } from "../components/table-forms";
import { itemOf } from "../features";
import type { ApiLine } from "../apis";
import { apiHref, jobsHref, planHref, tableGroupHref, tableHref, tablesHref } from "../links";
import { statusOf, type Plan } from "../plan";
import { RULES, tableOf, type Table, type TableCard } from "../tables";
import styles from "./table-screen.module.css";

type Named = { id: string; name: string };
type TableScreenProps = { plan: Plan; table: Table; card: TableCard; groups: Named[]; pointedToBy: string[]; /** APIs and jobs that read or write it */ usedBy: ApiLine[]; jobs: { id: string; name: string }[]; targets: string[]; previous?: { name: string }; next?: { name: string } };

export function TableScreen({ plan, table, card, groups, pointedToBy, usedBy, jobs, targets, previous, next }: TableScreenProps) {
  const { id, slug, name } = plan;
  const place = { id, slug };
  const status = statusOf(table.live);
  const group = groups.find(({ id }) => id === table.groupId);
  const live = table.columns.filter((column) => column.live).length;
  const tables = (names: string[]) => (names.length ? names.map((other) => <Link key={other} href={tableHref(slug, other)}>{other}</Link>) : <i>Nothing</i>);
  const facts = [
    { name: "Status", value: <Pill tone={status.tone}>{status.name}</Pill> },
    { name: "Key", value: card.keys.length ? card.keys.map((key) => <code key={key}>{key}</code>) : <i>None yet</i> },
    { name: "Group", value: group ? <Link href={tableGroupHref(slug, group.id)} className={styles.group}>{group.name}</Link> : <i>None</i> },
    { name: "Points to", value: tables(card.pointsTo) },
    { name: "Pointed to by", value: tables(pointedToBy) },
    {
      name: "Used by",
      value:
        usedBy.length + jobs.length ? (
          [
            ...usedBy.map((api) => ({ id: api.id, name: api.path, href: apiHref(slug, api) })),
            ...jobs.map((job) => ({ id: job.id, name: `Job: ${job.name}`, href: `${jobsHref(slug)}#${job.id}` })),
          ].map((user) => (
            <Link key={user.id} href={user.href} className={styles.api}>
              {user.name}
            </Link>
          ))
        ) : (
          <i>Nothing</i>
        ),
    },
  ];
  const beside = (other?: { name: string }) => other && { name: other.name, href: tableHref(slug, other.name) };
  const actions = (
    <>
      <EditTable plan={place} table={table} groups={groups} />
      <AddColumn plan={place} table={table} targets={targets} />
    </>
  );
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "Tables", href: tablesHref(slug) }, { name: table.name }]} />
      <PageTitle title={table.name}>
        {table.about ?? "What one row is isn't written yet. Add it with Edit table."}
      </PageTitle>
      <ActionLine actions={actions}>{plural(table.columns.length, "column")}</ActionLine>
      <dl className={styles.facts}>
        {facts.map(({ name, value }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <Section title="Columns" aside={table.columns.length ? `${live} of ${table.columns.length} live` : undefined}>
        {table.columns.length ? (
          <OpenColumns plan={place} table={table} targets={targets}>
            <div className={styles.table}>
              <div className={styles.head} aria-hidden="true">
                <span>Column</span>
                <span>Type</span>
                <span>Points to</span>
                <span>Status</span>
                <span />
              </div>
              <ul>
                {table.columns.map((column) => {
                  const own = statusOf(column.live);
                  return (
                    <li key={column.id} className={styles.row} data-item={itemOf(id, table.id, column.id)}>
                      <div className={styles.name}>
                        <b>
                          <OpenButton id={column.id}>{column.name}</OpenButton>
                        </b>
                        {RULES.filter((rule) => column[rule.id]).map((rule) => (
                          <span key={rule.id} className={rule.id === "key" ? styles.key : styles.tag}>
                            {rule.tag}
                          </span>
                        ))}
                        {column.note && <p>{column.note}</p>}
                      </div>
                      <div className={styles.type}>
                        <span className={styles.label}>Type</span>
                        {column.type}
                        {column.values && <small>{column.values}</small>}
                        {column.default && <small>starts as {column.default}</small>}
                      </div>
                      <div className={styles.points}>
                        <span className={styles.label}>Points to</span>
                        {column.pointsTo ? <Link href={tableHref(slug, tableOf(column.pointsTo))}>{column.pointsTo}</Link> : <i>—</i>}
                        {column.onDelete && <small>{column.onDelete === "cascade" ? "deleted with it" : "emptied when it's deleted"}</small>}
                      </div>
                      <div>
                        <Pill tone={own.tone}>{own.name}</Pill>
                      </div>
                      <span className={styles.go}>
                        <Icon name="open" />
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </OpenColumns>
        ) : (
          <Empty>No columns yet. Add one for each thing a row keeps.</Empty>
        )}
      </Section>
      <PreviousNext previous={beside(previous)} next={beside(next)} />
    </>
  );
}
