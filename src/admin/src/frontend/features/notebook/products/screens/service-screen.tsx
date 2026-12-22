// One thing a product runs on: what it's for, what it's waiting on, the
// workflow steps that use it, and the other products that have it too
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { OnThisPage } from "../../../../components/ui/on-this-page";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { Note } from "../../components/note";
import { todoCode, todoHref } from "../../work/links";
import { EditService } from "../components/service-forms";
import { Written } from "../components/written";
import { productHref, serviceGroupHref, serviceHref, stackHref, workflowHref } from "../links";
import type { Product } from "../product";
import { SERVICE_STATE, type Service, type ServiceState, type Todo } from "../stack";
import type { Named } from "../topics";
import styles from "./topic-screen.module.css";

type ServiceScreenProps = {
  product: Product;
  service: Service;
  group: Named;
  steps: { workflow: Named; number: number; does: string }[];
  others: { product: Product; service: { id: string; state: ServiceState; text: string | null } }[];
  note: string;
  choices: { groups: Named[]; todos: Todo[] };
  previous?: Named;
  next?: Named;
};

const PARTS = [
  { id: "for", title: "What it's for" },
  { id: "workflows", title: "Used in workflows" },
  { id: "others", title: "Other products" },
  { id: "notes", title: "My notes" },
];

export function ServiceScreen({ product, service, group, steps, others, note, choices, previous, next }: ServiceScreenProps) {
  const { slug } = product;
  const { id, name, oneLine, state, own, text, todo } = service;
  const inGroup = serviceGroupHref(slug, group.id);
  const beside = (other?: Named) => other && { name: other.name, href: serviceHref(slug, other.id) };

  return (
    <>
      <Trail steps={[{ name: product.name, href: productHref(slug) }, { name: "Stack", href: stackHref(slug) }, { name: group.name, href: inGroup }, { name }]} />
      <PageTitle title={name}>{oneLine}</PageTitle>
      <OnThisPage parts={PARTS}>
        <ActionLine
          actions={<EditService product={{ id: product.id, slug }} service={service} groups={choices.groups} todos={choices.todos} />}
        >
          <Link href={inGroup}>{group.name}</Link>
          <Pill tone={SERVICE_STATE[state].tone}>{SERVICE_STATE[state].name}</Pill>
          <span>{own ? "Its own" : "Shared"}</span>
          {todo && (
            <Link href={todoHref(todo.no)}>
              Waiting on {todoCode(todo.no)}: {todo.title}
            </Link>
          )}
        </ActionLine>
        <div className={styles.part}>
          <Section id="for" title="What it's for">
            {text ? <Written text={text} /> : <Empty>Not written yet.</Empty>}
          </Section>
        </div>
        <div className={styles.part}>
          <Section id="workflows" title="Used in workflows" aside={steps.length || undefined}>
            {steps.length ? (
              <Rows>
                {steps.map(({ workflow, number, does }) => (
                  <Row key={`${workflow.id}-${number}`} title={workflow.name} note={`Step ${number}: ${does.replace(/[[\]]/g, "")}`} href={workflowHref(slug, workflow.id)} />
                ))}
              </Rows>
            ) : (
              <Empty>No workflow step uses it yet. Pick it on a step, under Uses from Stack.</Empty>
            )}
          </Section>
        </div>
        <div className={styles.part}>
          <Section id="others" title="Other products" aside={own ? "each has its own" : "shared: a change here touches them too"}>
            {others.length ? (
              <Rows>
                {others.map((other) => (
                  <Row key={other.product.id} title={`${other.product.emoji} ${other.product.name}`} note={other.service.text?.replace(/[[\]]/g, "")} href={serviceHref(other.product.slug, other.service.id)}>
                    <Pill tone={SERVICE_STATE[other.service.state].tone}>{SERVICE_STATE[other.service.state].name}</Pill>
                  </Row>
                ))}
              </Rows>
            ) : (
              <Empty>Only {product.name} uses it.</Empty>
            )}
          </Section>
        </div>
        <div className={styles.part}>
          <Section id="notes" title="My notes">
            <Note key={id} name={`product/${product.id}/service/${id}`} label="My notes" body={note} example="Logins, links, what to check before you change it…" />
          </Section>
        </div>
        <PreviousNext previous={beside(previous)} next={beside(next)} />
      </OnThisPage>
    </>
  );
}
