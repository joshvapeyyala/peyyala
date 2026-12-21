// One topic about a product: its sections, what people ask about it, and your notes
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { OnThisPage } from "../../../../components/ui/on-this-page";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty, Section } from "../../../../components/ui/section";
import { Note } from "../../components/note";
import { AddQuestion, Questions } from "../components/questions";
import { AddSection, EditSection, EditTopic } from "../components/topic-forms";
import { Written } from "../components/written";
import { categoryHref, productHref, topicHref, topicsHref } from "../links";
import type { Product } from "../product";
import { stateOf } from "../groups";
import { itemOf, type Named, type Topic } from "../topics";
import styles from "./topic-screen.module.css";

type TopicScreenProps = { product: Product; topic: Topic; category: Named; note: string; choices: { categories: Named[]; askers: Named[] }; previous?: Named; next?: Named };

export function TopicScreen({ product, topic, category, note, choices, previous, next }: TopicScreenProps) {
  const { slug } = product;
  const { id, name, oneLine, sections, questions } = topic;
  const place = { product: product.id, topic: id };
  const state = stateOf("categories", topic);
  const inCategory = categoryHref(slug, category.id);
  const beside = (other?: Named) => other && { name: other.name, href: topicHref(slug, other.id) };
  const parts = [...sections.map((section) => ({ id: `section-${section.id}`, title: section.title })), { id: "questions", title: "What people ask" }, { id: "notes", title: "My notes" }];
  const action = (
    <>
      <EditTopic product={{ id: product.id, slug }} topic={topic} categories={choices.categories} />
      <AddSection place={place} />
    </>
  );

  return (
    <>
      <Trail steps={[{ name: product.name, href: productHref(slug) }, { name: "Topics", href: topicsHref(slug) }, { name: category.name, href: inCategory }, { name }]} />
      <PageTitle title={name} action={action}>
        {oneLine}
      </PageTitle>
      <OnThisPage parts={parts}>
        <div className={styles.facts}>
          <Link href={inCategory}>{category.name}</Link>
          <Pill tone={state.tone}>{state.name}</Pill>
        </div>
        {!sections.length && <Empty>Nothing written yet. Add the first section, like What it is.</Empty>}
        {sections.map((section) => (
          <div key={section.id} className={styles.part} data-item={itemOf(product.id, id, section.id)}>
            <Section id={`section-${section.id}`} title={section.title} action={<EditSection place={place} section={section} />}>
              {section.text ? <Written look={section.look} text={section.text} /> : <Empty>Not written yet.</Empty>}
            </Section>
          </div>
        ))}
        <div className={styles.part}>
          <Section id="questions" title="What people ask" aside={questions.length || undefined} action={<AddQuestion place={place} askers={choices.askers} />}>
            {questions.length ? <Questions place={place} questions={questions} askers={choices.askers} /> : <Empty>No questions yet.</Empty>}
          </Section>
          <Section id="notes" title="My notes">
            <Note key={id} name={`product/${product.id}/topic/${id}`} label="My notes" body={note} example="What clicked, links, what to look up…" />
          </Section>
        </div>
        <PreviousNext previous={beside(previous)} next={beside(next)} />
      </OnThisPage>
    </>
  );
}
