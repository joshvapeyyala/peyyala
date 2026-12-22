// The work a plan's app does by itself: on a schedule, or after something happens
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { AddJob } from "../components/job-forms";
import { OpenJobs } from "../components/opened";
import { itemOf } from "../features";
import { TRIGGER_IDS, TRIGGERS, type Job } from "../jobs";
import { apisHref, planHref } from "../links";
import { statusOf, type Plan } from "../plan";
import styles from "./jobs-screen.module.css";

/** How far Jobs has got */
export type JobCounts = { all: number; live: number; toFinish: number; webhooks: number };

/** Which tables it touches, in one line */
function tablesLine({ reads, writes }: Job) {
  const said = (verb: string, names: string[]) => (names.length > 3 ? `${verb} ${plural(names.length, "table")}` : `${verb} ${names.join(", ")}`);
  return [reads.length && said("reads", reads), writes.length && said("writes", writes)].filter(Boolean).join(" · ");
}

export function JobsScreen({ plan, jobs, counts }: { plan: Plan; jobs: Job[]; counts: JobCounts }) {
  const { id, slug, name } = plan;
  const place = { id, slug };
  const numbers = [
    { name: "Jobs", count: counts.all, of: "it does by itself" },
    { name: "Live", count: counts.live, of: `of ${counts.all}` },
    { name: "To finish", count: counts.toFinish, of: counts.toFinish ? "missing something" : "nothing missing" },
  ];
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "Jobs" }]} />
      <PageTitle title="Jobs">
        The work {name} does by itself, when nobody is clicking: on a schedule, or after something happens. Say when each runs, what it touches, and what happens if it fails, since nobody is watching when it does.
      </PageTitle>
      <Counts counts={numbers} />
      <ActionLine actions={<AddJob plan={place} trigger="schedule" />}>{plural(jobs.length, "job")}</ActionLine>
      {TRIGGER_IDS.map((trigger) => {
        const own = jobs.filter((job) => job.trigger === trigger);
        return (
          <Section key={trigger} id={trigger} title={TRIGGERS[trigger].name} aside={own.length ? `${own.filter(({ live }) => live).length} of ${own.length} live` : undefined}>
            {own.length ? (
              <OpenJobs plan={place} jobs={own}>
                <Rows>
                  {own.map((job) => {
                    const status = statusOf(job.live);
                    const tables = tablesLine(job);
                    return (
                      <Row key={job.id} item={itemOf(id, job.id)} anchor={job.id} opens={job.id} title={job.name} note={job.does ?? "What it does isn't written yet"}>
                        <small className={styles.when}>
                          {job.when ?? "When isn't said"}
                          {tables && <span>{tables}</span>}
                        </small>
                        {job.toFinish.length > 0 && (
                          <span title={`To finish: ${job.toFinish.join(", ")}`}>
                            <Pill tone="warn">To finish</Pill>
                          </span>
                        )}
                        <Pill tone={status.tone}>{status.name}</Pill>
                      </Row>
                    );
                  })}
                </Rows>
              </OpenJobs>
            ) : (
              <Empty>None yet: {TRIGGERS[trigger].like}. Use Add job to put one here.</Empty>
            )}
          </Section>
        );
      })}
      <p className={styles.webhooks}>
        <Link href={apisHref(slug)}>{counts.webhooks ? `Other services call ${plural(counts.webhooks, "API")}: they're in APIs` : "When another service calls the app, that's an API: it's in APIs"} ›</Link>
      </p>
    </>
  );
}
