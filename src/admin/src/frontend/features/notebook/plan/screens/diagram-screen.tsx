// The design: the drawing of a plan's parts and arrows, and its flows. Picking a
// flow lights up its steps in the drawing.
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { AddArrow, AddFlow, AddFlowStep, AddPart, EditFlow, EditFlowStep } from "../components/design-forms";
import { Diagram } from "../components/diagram";
import { arrowName, type Design } from "../design";
import { itemOf } from "../features";
import { designHref, diagramHref, planHref } from "../links";
import type { Plan } from "../plan";
import styles from "./diagram-screen.module.css";

type DiagramScreenProps = { plan: Plan; design: Design; /** The flow picked, from the address */ flowId?: string };

export function DiagramScreen({ plan, design, flowId }: DiagramScreenProps) {
  const { id, slug, name } = plan;
  const place = { id, slug };
  const { parts, arrows, flows } = design;
  const flow = flows.find((one) => one.id === flowId);
  const toFinish = parts.filter((part) => part.toFinish.length).length;
  const numbers = [
    { name: "Parts", count: parts.length, of: "big pieces" },
    { name: "Arrows", count: arrows.length, of: "who talks to whom" },
    { name: "Flows", count: flows.length, of: "step by step" },
    { name: "To finish", count: toFinish, of: toFinish ? "parts missing something" : "nothing missing" },
  ];
  const action = (
    <>
      <AddArrow plan={place} parts={parts} />
      <AddPart plan={place} first={!parts.length} dependencies={design.dependencies} />
    </>
  );
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "System design", href: designHref(slug) }, { name: "The design" }]} />
      <PageTitle title="The design" action={action}>
        The parts {name} is made of and how they talk to each other. Drag a part to move it; click a part or an arrow to change it.
      </PageTitle>
      <Counts counts={numbers} />
      {parts.length ? <Diagram plan={place} design={design} flow={flow} /> : <Empty>Nothing drawn yet. Add a part for each big piece: who uses it, the website, the server, the database, and any outside services. Then add the arrows between them.</Empty>}

      <Section title="Flows" aside={flows.length ? plural(flows.length, "flow") : undefined} action={parts.length > 1 && <AddFlow plan={place} />}>
        {flows.length ? (
          <div className={styles.flows}>
            {flows.map((one) => (
              <Link key={one.id} href={diagramHref(slug, one.id === flowId ? undefined : one.id)} scroll={false} aria-current={one.id === flowId ? "true" : undefined} data-item={itemOf(id, one.id)}>
                {one.name} <em>{one.steps.length}</em>
              </Link>
            ))}
          </div>
        ) : (
          <Empty>No flows yet. A flow walks through one thing someone does, like signing in, along the arrows.</Empty>
        )}
        {flow && (
          <div className={styles.flow} data-item={itemOf(id, flow.id)}>
            <header>
              <h3>{flow.name}</h3>
              <span>{plural(flow.steps.length, "step")}</span>
              <EditFlow plan={place} flow={flow} />
              <AddFlowStep plan={place} flow={flow} parts={parts} arrows={arrows} />
            </header>
            {flow.steps.length ? (
              <Rows>
                {flow.steps.map((step, at) => {
                  const arrow = arrows.find((one) => one.id === step.arrowId);
                  return (
                    <Row key={step.id} item={itemOf(id, flow.id, step.id)} number={at + 1} title={arrow ? arrowName(parts, arrow) : "An arrow that's gone"} note={step.say ?? "What happens here isn't written yet"}>
                      <EditFlowStep plan={place} flow={flow} parts={parts} arrows={arrows} step={step} number={at + 1} />
                    </Row>
                  );
                })}
              </Rows>
            ) : (
              <Empty>No steps yet. Add one for each arrow, in the order things happen.</Empty>
            )}
          </div>
        )}
      </Section>
    </>
  );
}
