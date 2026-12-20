// A plan's first page: what it is, who it's for, and what it isn't doing
import { Trail } from "../../../../components/frame/trail";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty, Section } from "../../../../components/ui/section";
import { Words } from "../../../../components/ui/words";
// The same card as a product's Overview
import styles from "../../products/screens/overview-screen.module.css";
import { EditPlan } from "../components/plan-forms";
import { planHref } from "../links";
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

export function PlanScreen({ plan, previous, next }: { plan: Plan; previous?: Plan; next?: Plan }) {
  const { name, emoji, live, about, not } = plan;
  const status = statusOf(live);
  return (
    <>
      <Trail steps={[{ name }]} />
      <PageTitle title={name} action={<EditPlan plan={plan} />}>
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
      </div>

      <Section title="Not doing, for now" aside="so nobody builds it by mistake">
        {not ? <Words>{not}</Words> : <Empty>Nothing ruled out yet.</Empty>}
      </Section>
      <PreviousNext previous={beside(previous)} next={beside(next)} />
    </>
  );
}
