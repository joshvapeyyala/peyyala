// One workflow: what sets it off, each step and who does it, where it ends, and
// what can go wrong
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { OnThisPage } from "../../../../components/ui/on-this-page";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { Note } from "../../components/note";
import { ActorTag } from "../components/actor-tag";
import { AddStep, EditStep, EditWorkflow } from "../components/workflow-forms";
import { WithGaps } from "../components/written";
import { stateOf } from "../groups";
import { productHref, serviceHref, topicHref, workflowGroupHref, workflowHref, workflowsHref } from "../links";
import type { Product } from "../product";
import { itemOf, type Named } from "../topics";
import type { Workflow } from "../workflows";
import styles from "./workflow-screen.module.css";

type WorkflowScreenProps = {
  product: Product;
  workflow: Workflow;
  group: Named;
  actors: Named[];
  topics: Named[];
  /** Stack's services, for the steps that use them */
  services: Named[];
  note: string;
  choices: { groups: Named[]; topics: { name: string; options: Named[] }[]; services: { name: string; options: Named[] }[] };
  previous?: Named;
  next?: Named;
};

/** The two ends of the line of steps */
function End({ title, text }: { title: string; text: string | null }) {
  return (
    <li className={styles.end}>
      <span className={styles.dot} aria-hidden="true" />
      <div>
        <small>{title}</small>
        <p>{text ? <WithGaps text={text} /> : <em>Not written yet</em>}</p>
      </div>
    </li>
  );
}

function Fails({ lines, label }: { lines: string[]; label: string }) {
  return (
    <ul className={styles.fails} aria-label={label}>
      {lines.map((line, i) => (
        <li key={i}>
          <i aria-hidden="true">✕</i>
          <span>
            <WithGaps text={line} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function WorkflowScreen({ product, workflow, group, actors, topics, services, note, choices, previous, next }: WorkflowScreenProps) {
  const { slug } = product;
  const { id, name, oneLine, start, end, steps, fails } = workflow;
  const place = { product: product.id, workflow: id };
  const state = stateOf("workflowGroups", workflow);
  const inGroup = workflowGroupHref(slug, group.id);
  const beside = (other?: Named) => other && { name: other.name, href: workflowHref(slug, other.id) };
  const parts = [
    { id: "steps", title: "Steps" },
    ...(fails.length ? [{ id: "fails", title: "Anything else" }] : []),
    { id: "topics", title: "Related topics" },
    { id: "notes", title: "My notes" },
  ];
  const action = (
    <>
      <EditWorkflow product={{ id: product.id, slug }} workflow={workflow} choices={choices} />
      <AddStep place={place} actors={actors} steps={steps} services={choices.services} />
    </>
  );

  return (
    <>
      <Trail steps={[{ name: product.name, href: productHref(slug) }, { name: "Workflows", href: workflowsHref(slug) }, { name: group.name, href: inGroup }, { name }]} />
      <PageTitle title={name} action={action}>
        {oneLine}
      </PageTitle>
      <OnThisPage parts={parts}>
        <div className={styles.facts}>
          <Link href={inGroup}>{group.name}</Link>
          <span>{plural(steps.length, "step")}</span>
          <Pill tone={state.tone}>{state.name}</Pill>
        </div>
        <Section id="steps" title="Steps">
          <ol className={styles.steps}>
            <End title="Starts when" text={start} />
            {steps.map((step, i) => {
              const before = steps[i - 1];
              return (
                <li key={step.id} className={styles.step} data-item={itemOf(product.id, id, step.id)}>
                  <span className={styles.number}>{i + 1}</span>
                  <div className={styles.card}>
                    <div className={styles.head}>
                      <ActorTag actors={actors} id={step.by} />
                      {before && before.by !== step.by && <em>← from {actors.find((actor) => actor.id === before.by)?.name}</em>}
                      <EditStep place={place} step={step} number={i + 1} actors={actors} steps={steps} services={choices.services} />
                    </div>
                    <p>
                      <WithGaps text={step.does} />
                    </p>
                    {step.how && (
                      <small className={styles.how}>
                        <WithGaps text={step.how} />
                      </small>
                    )}
                    {step.uses.length > 0 && (
                      <div className={styles.uses}>
                        {services
                          .filter((service) => step.uses.includes(service.id))
                          .map((service) => (
                            <Link key={service.id} href={serviceHref(slug, service.id)}>
                              <small>Uses</small> {service.name}
                            </Link>
                          ))}
                      </div>
                    )}
                    {step.fails.length > 0 && <Fails lines={step.fails} label="What can go wrong here" />}
                  </div>
                </li>
              );
            })}
            <End title="Ends with" text={end} />
          </ol>
          {!steps.length && <Empty>No steps yet. Add the first one: who does what to start it off.</Empty>}
        </Section>
        {fails.length > 0 && (
          <Section id="fails" title="Anything else that can go wrong" aside={fails.length}>
            <Fails lines={fails} label="Anything else that can go wrong" />
          </Section>
        )}
        <Section id="topics" title="Related topics">
          {topics.length ? (
            <div className={styles.topics}>
              {topics.map((topic) => (
                <Link key={topic.id} href={topicHref(slug, topic.id)}>
                  {topic.name}
                </Link>
              ))}
            </div>
          ) : (
            <Empty>None yet. Pick the topics that explain it with Edit workflow.</Empty>
          )}
        </Section>
        <Section id="notes" title="My notes">
          <Note key={id} name={`product/${product.id}/workflow/${id}`} label="My notes" body={note} example="How you'd explain it, what people get wrong, what to check…" />
        </Section>
        <PreviousNext previous={beside(previous)} next={beside(next)} />
      </OnThisPage>
    </>
  );
}
