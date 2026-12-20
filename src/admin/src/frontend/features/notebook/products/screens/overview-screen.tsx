// A product's first page: its facts, what to say about it, and what to check first
import type { ReactNode } from "react";
import { Trail } from "../../../../components/frame/trail";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty, Section } from "../../../../components/ui/section";
import { SideBySide } from "../../../../components/ui/side-by-side";
import { SummaryCards } from "../../../../components/ui/summary-cards";
import { Words } from "../../../../components/ui/words";
import { plural } from "../../../../lib/format";
import { Note } from "../../components/note";
import { Checks } from "../components/checks";
import { EditChecks, EditProduct, EditSay } from "../components/product-forms";
import { productHref, questionsHref, stackHref, topicsHref, workflowsHref } from "../links";
import { AUDIENCE, STATUS, type Product } from "../product";
import styles from "./overview-screen.module.css";

type OverviewScreenProps = { product: Product; topics: Counts; workflows: Counts; stack: Counts; questions: Counts; note: string; previous?: Product; next?: Product };

type Counts = { all: number; written: number; gaps: number };

/** How far a part of the guide has got, as a card */
const partCard = (name: string, href: string, doneWord: string, { all, written, gaps }: Counts) => ({
  name,
  href,
  count: written,
  of: `of ${all} ${doneWord}`,
  needsYou: gaps > 0 && `${plural(gaps, "gap")} to fill in`,
  fine: all ? "No gaps left" : "None yet",
});

const beside = (product?: Product) => product && { name: product.name, href: productHref(product.slug) };

const WORDS_A_SECOND = 2.5;
/** To the nearest ten seconds */
const secondsToSay = (text: string) => Math.max(1, Math.round(text.split(/\s+/).length / WORDS_A_SECOND / 10)) * 10;

/** The facts that are filled in */
function factsOf({ category, audience, address, url, later, tools }: Product) {
  const facts: { name: string; value: ReactNode }[] = [
    { name: "Category", value: category },
    { name: "For", value: audience && AUDIENCE[audience] },
    { name: "Address", value: address },
    { name: "Link", value: url && <a href={url} target="_blank" rel="noreferrer">{url.replace(/^https?:\/\/|\/$/g, "")}</a> },
    { name: "Later", value: later },
    { name: "Built with", value: tools.length > 0 && <span className={styles.tools}>{tools.map((tool) => <i key={tool}>{tool}</i>)}</span> },
  ];
  return facts.filter(({ value }) => value);
}

export function OverviewScreen({ product, topics, workflows, stack, questions, note, previous, next }: OverviewScreenProps) {
  const { id, slug, name, emoji, status, oneLine, say, checks } = product;
  const facts = factsOf(product);
  const parts = [partCard("Topics", topicsHref(slug), "written", topics), partCard("Workflows", workflowsHref(slug), "explained", workflows), partCard("Stack", stackHref(slug), "in use", stack), partCard("Questions", questionsHref(slug), "you can answer", questions)];
  return (
    <>
      <Trail steps={[{ name }]} />
      <PageTitle title={name} action={<EditProduct product={product} />}>
        {oneLine}
      </PageTitle>
      <div className={styles.card}>
        <div className={styles.head}>
          <span aria-hidden="true">{emoji}</span>
          <Pill tone={STATUS[status].tone}>{STATUS[status].name}</Pill>
        </div>
        {facts.length ? (
          <dl>
            {facts.map(({ name, value }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <Empty>No details yet. Add them with Edit product.</Empty>
        )}
      </div>

      <Section title="Part by part">
        <SummaryCards cards={parts} />
      </Section>

      <div className={styles.parts}>
        <SideBySide>
          <Section title="What to say" aside={say ? `about ${secondsToSay(say)} seconds` : undefined} action={<EditSay product={product} />}>
            {say ? (
              <blockquote className={styles.say}>
                <Words>{say}</Words>
              </blockquote>
            ) : (
              <Empty>Not written yet: how you&apos;d describe it out loud.</Empty>
            )}
          </Section>
          <Section title="Check before you say it" aside={checks.length || undefined} action={<EditChecks product={product} />}>
            {checks.length ? <Checks product={product} /> : <Empty>Nothing to check.</Empty>}
          </Section>
        </SideBySide>
      </div>

      <Section title="My notes">
        <Note key={id} name={`product/${id}`} label="My notes" body={note} example="Ideas, links, what people said about it…" />
      </Section>
      <PreviousNext previous={beside(previous)} next={beside(next)} />
    </>
  );
}
