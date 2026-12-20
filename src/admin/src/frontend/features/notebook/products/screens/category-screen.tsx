// One category of a product's topics
import { Trail } from "../../../../components/frame/trail";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { AddTopic, EditCategory } from "../components/topic-forms";
import { categoryHref, productHref, topicHref, topicsHref } from "../links";
import type { Product } from "../product";
import { itemOf, stateOf, type Category, type Named } from "../topics";

type CategoryScreenProps = { product: Product; category: Category; choices: Named[]; previous?: Named; next?: Named };

export function CategoryScreen({ product, category, choices, previous, next }: CategoryScreenProps) {
  const { slug } = product;
  const { id, name, hint, topics, done } = category;
  const place = { id: product.id, slug };
  const beside = (other?: Named) => other && { name: other.name, href: categoryHref(slug, other.id) };
  const action = (
    <>
      <EditCategory product={place} category={category} />
      <AddTopic product={place} categories={choices} categoryId={id} />
    </>
  );
  return (
    <>
      <Trail steps={[{ name: product.name, href: productHref(slug) }, { name: "Topics", href: topicsHref(slug) }, { name }]} />
      <PageTitle title={name} action={action}>
        {hint}
      </PageTitle>
      <Section title="Topics" aside={topics.length ? `${done} of ${topics.length} written` : undefined}>
        {topics.length ? (
          <Rows>
            {topics.map((topic) => {
              const { name, tone } = stateOf(topic);
              return (
                <Row key={topic.id} item={itemOf(product.id, topic.id)} title={topic.name} note={topic.oneLine} href={topicHref(slug, topic.id)}>
                  <Pill tone={tone}>{name}</Pill>
                </Row>
              );
            })}
          </Rows>
        ) : (
          <Empty>No topics in this category yet.</Empty>
        )}
      </Section>
      <PreviousNext previous={beside(previous)} next={beside(next)} />
    </>
  );
}
