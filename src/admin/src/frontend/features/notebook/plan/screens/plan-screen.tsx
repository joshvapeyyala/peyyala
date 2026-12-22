// A plan's first page: what it is, who it's for, and what it isn't doing
import { Trail } from "../../../../components/frame/trail";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty, Section } from "../../../../components/ui/section";
import { SummaryCards } from "../../../../components/ui/summary-cards";
import { Words } from "../../../../components/ui/words";
// The same card as a product's Overview
import styles from "../../products/screens/overview-screen.module.css";
import { EditPlan } from "../components/plan-forms";
import type { DependencyCounts } from "./dependencies-screen";
import type { DesignCounts } from "./design-screen";
import type { TableCounts } from "./tables-screen";
import type { CheckCounts } from "../check";
import { apisHref, checkHref, dependenciesHref, designHref, essentialsHref, featuresHref, foldersHref, jobsHref, planHref, settingsHref, tablesHref } from "../links";
import type { ApiCounts } from "./apis-screen";
import type { JobCounts } from "./jobs-screen";
import type { EssentialCounts } from "../essentials";
import type { FolderCounts } from "./folders-screen";
import type { SettingCounts } from "./settings-screen";
import { linkOf, statusOf, type Plan } from "../plan";

const beside = (plan?: Plan) => plan && { name: plan.name, href: planHref(plan.slug) };
const LINKED = ["url", "repo"];

/** Its details, each said even when it's missing */
const DETAILS = [
  { key: "for", name: "For" },
  { key: "users", name: "Who uses it" },
  { key: "url", name: "Live site" },
  { key: "repo", name: "Code" },
] as const;

type PlanScreenProps = { plan: Plan; features: { areas: number; all: number; live: number }; design: DesignCounts; dependencies: DependencyCounts; tables: TableCounts; apis: ApiCounts; jobs: JobCounts; settings: SettingCounts; folders: FolderCounts; essentials: EssentialCounts; check: Omit<CheckCounts, "essentials">; previous?: Plan; next?: Plan };

export function PlanScreen({ plan, features, design, dependencies, tables, apis, jobs, settings, folders, essentials, check, previous, next }: PlanScreenProps) {
  const { slug, name, emoji, live, about, not } = plan;
  const status = statusOf(live);
  /** How far each page has got. More come as they're built. */
  const parts = [
    { name: "Features", href: featuresHref(slug), count: features.live, of: `of ${features.all} live`, needsYou: false as const, fine: features.all ? `in ${features.areas} areas` : "None yet" },
    {
      name: "System design",
      href: designHref(slug),
      count: design.parts,
      of: `parts, ${design.arrows} arrows`,
      needsYou: design.toFinish > 0 && `${design.toFinish} to finish`,
      fine: design.parts || design.decisions ? `${design.flows} flows, ${design.decisions} decisions` : "Not drawn yet",
    },
    {
      name: "Dependencies",
      href: dependenciesHref(slug),
      count: dependencies.live,
      of: `of ${dependencies.all} live`,
      needsYou: dependencies.toFinish > 0 && `${dependencies.toFinish} to finish`,
      fine: dependencies.all ? "Nothing to finish" : "None yet",
    },
    { name: "Tables", href: tablesHref(slug), count: tables.tables, of: `tables, ${tables.columns} columns`, needsYou: false as const, fine: tables.tables ? `${tables.live} live, ${tables.links} links` : "None yet" },
    {
      name: "APIs",
      href: apisHref(slug),
      count: apis.live,
      of: `of ${apis.all} live`,
      needsYou: apis.toFinish > 0 && `${apis.toFinish} to finish`,
      fine: apis.all ? "Nothing to finish" : "None yet",
    },
    {
      name: "Jobs",
      href: jobsHref(slug),
      count: jobs.live,
      of: `of ${jobs.all} live`,
      needsYou: jobs.toFinish > 0 && `${jobs.toFinish} to finish`,
      fine: jobs.all ? "Nothing to finish" : "None yet",
    },
    {
      name: "Settings",
      href: settingsHref(slug),
      count: settings.setLive,
      of: `of ${settings.all} set live`,
      needsYou: settings.toFinish > 0 && `${settings.toFinish} to finish`,
      fine: settings.all ? `${settings.secrets} secrets` : "None yet",
    },
    {
      name: "Folders",
      href: foldersHref(slug),
      count: folders.folders,
      of: `folders, ${folders.files} files`,
      needsYou: folders.toFinish > 0 && `${folders.toFinish} to finish`,
      fine: folders.folders + folders.files ? "Each says what it's for" : "None yet",
    },
    {
      name: "Essentials",
      href: essentialsHref(slug),
      count: essentials.ready,
      of: `of ${essentials.launch} ready for launch`,
      needsYou: essentials.open > 0 && `${essentials.open} to decide`,
      fine: `${essentials.done} done, ${essentials.planned} planned, ${essentials.no} not needed`,
    },
    {
      name: "Check & build",
      href: checkHref(slug),
      count: check.live,
      of: `of ${check.all} built`,
      needsYou: check.toLook > 0 && `${check.toLook} to look at`,
      fine: "Nothing to fix",
    },
  ];
  return (
    <>
      <Trail steps={[{ name }]} />
      <PageTitle title={name}>
        {about ?? "Nothing about what it does yet. Add it with Edit plan."}
      </PageTitle>
      <div className={styles.card}>
        <div className={styles.head}>
          <span aria-hidden="true">{emoji}</span>
          <Pill tone={status.tone}>{status.name}</Pill>
        </div>
        <dl>
          {DETAILS.map(({ key, name }) => {
            const value = plan[key];
            return (
              <div key={key}>
                <dt>{name}</dt>
                <dd>
                  {!value ? (
                    <span className={styles.missing}>Not added</span>
                  ) : LINKED.includes(key) ? (
                    <a href={linkOf(value)} target="_blank" rel="noreferrer">
                      {value.replace(/^https?:\/\//, "")} ↗
                    </a>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
        <div>
          <EditPlan plan={plan} />
        </div>
      </div>

      <Section title="Part by part">
        <SummaryCards cards={parts} />
      </Section>

      <Section title="Not doing, for now" aside="so nobody builds it by mistake">
        {not ? <Words>{not}</Words> : <Empty>Nothing ruled out yet.</Empty>}
      </Section>
      <PreviousNext previous={beside(previous)} next={beside(next)} />
    </>
  );
}
