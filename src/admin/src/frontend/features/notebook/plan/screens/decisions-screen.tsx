// Key decisions: the big choices that shape what a plan builds, and why
import { Trail } from "../../../../components/frame/trail";
import { PageTitle } from "../../../../components/ui/page-title";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { AddDecision, EditDecision } from "../components/design-forms";
import type { Decision } from "../design";
import { itemOf } from "../features";
import { designHref, planHref } from "../links";
import type { Plan } from "../plan";
import styles from "./decisions-screen.module.css";

/** The columns, and what each one says when it's empty */
const COLUMNS = [
  { key: "chose", name: "We chose" },
  { key: "why", name: "Because" },
  { key: "insteadOf", name: "Instead of" },
] as const;

export function DecisionsScreen({ plan, decisions }: { plan: Plan; decisions: Decision[] }) {
  const { id, slug, name } = plan;
  const place = { id, slug };
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "System design", href: designHref(slug) }, { name: "Key decisions" }]} />
      <PageTitle title="Key decisions" action={<AddDecision plan={place} first={!decisions.length} />}>
        The choices that shape {name}, and why. Whoever works on it next will want to know.
      </PageTitle>
      <Section title="Decisions" aside={decisions.length ? plural(decisions.length, "decision") : undefined}>
        {decisions.length ? (
          <div className={styles.table}>
            <div className={styles.head} aria-hidden="true">
              {COLUMNS.map(({ key, name }) => (
                <span key={key}>{name}</span>
              ))}
              <span />
            </div>
            <ul>
              {decisions.map((decision) => (
                <li key={decision.id} className={styles.row} data-item={itemOf(id, decision.id)}>
                  {COLUMNS.map(({ key, name }) => (
                    <div key={key} className={styles[key]}>
                      <span className={styles.label}>{name}</span>
                      {decision[key] ?? <i>Not written yet</i>}
                    </div>
                  ))}
                  <EditDecision plan={place} decision={decision} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <Empty>No decisions yet. Write down the big choices, like one database or many, and why you made them.</Empty>
        )}
      </Section>
    </>
  );
}
