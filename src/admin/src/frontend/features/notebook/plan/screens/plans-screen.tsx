// Every plan: what it's for, and where it stands
import Link from "next/link";
import { ActionLine } from "../../../../components/ui/action-line";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { Empty } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
// The same cards as Products
import styles from "../../products/screens/products-screen.module.css";
import { AddPlan } from "../components/plan-forms";
import { planHref } from "../links";
import { PLAN_STATUS, statusOf, type Plan } from "../plan";

export function PlansScreen({ plans }: { plans: Plan[] }) {
  const counts = [
    { name: "Plans", count: plans.length },
    ...Object.entries(PLAN_STATUS).map(([status, { name }]) => ({ name, count: plans.filter(({ live }) => live === (status === "live")).length })),
  ];
  return (
    <>
      <PageTitle title="Plans">
        Each plan is one thing you&apos;re about to build, written down before you build it: what it does, its tables, its APIs and the rest.
      </PageTitle>
      {plans.length > 0 && <Counts counts={counts} />}
      <ActionLine actions={<AddPlan />}>{plural(plans.length, "plan")}</ActionLine>
      {plans.length ? (
        <ul className={styles.cards}>
          {plans.map(({ id, slug, name, emoji, live, for: owner, about, users }) => (
            <li key={id} data-item={id}>
              <span className={styles.emoji} aria-hidden="true">
                {emoji}
              </span>
              <div className={styles.name}>
                <h2>
                  <Link href={planHref(slug)}>{name}</Link>
                </h2>
                {owner && <small>{owner}</small>}
              </div>
              <Pill tone={statusOf(live).tone}>{statusOf(live).name}</Pill>
              {about && <p>{about}</p>}
              <footer>
                <span>{users ?? "Who uses it isn't written yet"}</span>
              </footer>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No plans yet. Add the first one.</Empty>
      )}
    </>
  );
}
