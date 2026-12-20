// One group of a product's guide: a category of topics, or a group of workflows or services
import { Trail } from "../../../../components/frame/trail";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { EditGroup } from "../components/group-forms";
import { AddTopic } from "../components/topic-forms";
import { AddQuestionTo } from "../components/questions";
import { AddService } from "../components/service-forms";
import { AddWorkflow } from "../components/workflow-forms";
import { GROUP_KINDS, lookOf, type Group, type GroupKind } from "../groups";
import { productHref } from "../links";
import type { Product } from "../product";
import { itemOf, type Named } from "../topics";

/** What adds an item to a group of each kind */
const ADD = { categories: AddTopic, workflowGroups: AddWorkflow, serviceGroups: AddService, askers: AddQuestionTo };

type GroupScreenProps = { product: Product; kind: GroupKind; group: Group; choices: Named[]; /** For a question: the topics it can go in */ topics: Named[]; previous?: Named; next?: Named };

export function GroupScreen({ product, kind, group, choices, topics, previous, next }: GroupScreenProps) {
  const { slug } = product;
  const { part, items: itemsWord, done: doneWord, partHref, groupHref, itemHref } = GROUP_KINDS[kind];
  const { id, name, hint, items, done } = group;
  const place = { id: product.id, slug };
  const Add = ADD[kind];
  const beside = (other?: Named) => other && { name: other.name, href: groupHref(slug, other.id) };
  const action = (
    <>
      <EditGroup product={place} kind={kind} group={group} />
      <Add product={place} groups={choices} groupId={id} topics={topics} />
    </>
  );
  return (
    <>
      <Trail steps={[{ name: product.name, href: productHref(slug) }, { name: part, href: partHref(slug) }, { name }]} />
      <PageTitle title={name} action={action}>
        {hint}
      </PageTitle>
      <Section title={part} aside={items.length ? `${done} of ${items.length} ${doneWord}` : undefined}>
        {items.length ? (
          <Rows>
            {items.map((item) => {
              const { name, tone } = lookOf(kind, item);
              return (
                <Row key={item.id} item={itemOf(product.id, item.id)} title={item.name} note={item.oneLine} href={itemHref(slug, item.id)}>
                  <Pill tone={tone}>{name}</Pill>
                </Row>
              );
            })}
          </Rows>
        ) : (
          <Empty>No {itemsWord} in it yet.</Empty>
        )}
      </Section>
      <PreviousNext previous={beside(previous)} next={beside(next)} />
    </>
  );
}
