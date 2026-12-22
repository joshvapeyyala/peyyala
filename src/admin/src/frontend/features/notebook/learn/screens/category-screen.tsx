// One category: its topics, and how you're doing on each
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { ButtonLink } from "../../../../components/ui/button";
import { Icon } from "../../../../components/ui/icon";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { EditCategory } from "../components/category-forms";
import { AddTopic } from "../components/topic-forms";
import { categoryHref, roundHref, topicHref } from "../links";
import { TOPIC_STATE } from "../states";
import type { Category } from "./topics-screen";

type Named = { id: string; name: string };
type CategoryScreenProps = { category: Category; choices: Named[]; previous?: Named; next?: Named };

const beside = (category?: Named) => category && { name: category.name, href: categoryHref(category.id) };

export function CategoryScreen({ category, choices, previous, next }: CategoryScreenProps) {
  const { id, name, hint, topics, done } = category;
  const actions = (
    <>
      {topics.some(({ counts }) => counts.all > 0) && (
        <ButtonLink href={roundHref("all", { category: id })}>
          <Icon name="play" /> Practise
        </ButtonLink>
      )}
      <EditCategory category={category} />
      <AddTopic categories={choices} categoryId={id} />
    </>
  );
  return (
    <>
      <Trail steps={[{ name }]} />
      <PageTitle title={name}>{hint}</PageTitle>
      <ActionLine actions={actions}>{plural(topics.length, "topic")}</ActionLine>
      <Section title="Topics" aside={topics.length ? `${done} of ${topics.length} you can answer` : undefined}>
        {topics.length ? (
          <Rows>
            {topics.map(({ id, name, oneLine, state, counts }) => (
              <Row key={id} item={id} title={name} note={oneLine} href={topicHref(id)}>
                {counts.all > 0 && `${counts.knew} of ${counts.all}`}
                <Pill tone={TOPIC_STATE[state].tone}>{TOPIC_STATE[state].name}</Pill>
              </Row>
            ))}
          </Rows>
        ) : (
          <Empty>No topics in this category yet.</Empty>
        )}
      </Section>
      <PreviousNext previous={beside(previous)} next={beside(next)} />
    </>
  );
}
