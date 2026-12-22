// One question: answer it out loud, check, and the other questions on its topic
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { OnThisPage } from "../../../../components/ui/on-this-page";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { Note } from "../../components/note";
import { RESULT } from "../../learn/states";
import { Practise } from "../components/practise";
import { EditQuestion } from "../components/questions";
import { askerHref, productHref, questionHref, questionsHref, topicHref } from "../links";
import type { Product } from "../product";
import type { Named, Question, QuestionLine } from "../topics";
import styles from "./topic-screen.module.css";

type QuestionScreenProps = {
  product: Product;
  question: QuestionLine & Pick<Question, "knew"> & { ownId: string };
  asker: Named;
  same: (Named & { asker: string })[];
  note: string;
  choices: { askers: Named[]; topics: Named[] };
  previous?: Named;
  next?: Named;
};

const PARTS = [
  { id: "practise", title: "Answer it" },
  { id: "same", title: "Same topic" },
  { id: "notes", title: "My notes" },
];

export function QuestionScreen({ product, question, asker, same, note, choices, previous, next }: QuestionScreenProps) {
  const { slug } = product;
  const { ownId, name, answer, knew, state, gaps, topic } = question;
  const result = RESULT[state];
  const beside = (other?: Named) => other && { name: other.name, href: questionHref(slug, other.id) };
  const edit = (
    <EditQuestion product={{ id: product.id, slug }} topic={topic.id} question={{ id: ownId, question: name, asker: question.asker, answer, knew, result: state }} askers={choices.askers} topics={choices.topics} />
  );

  return (
    <>
      <Trail steps={[{ name: product.name, href: productHref(slug) }, { name: "Questions", href: questionsHref(slug) }, { name: asker.name, href: askerHref(slug, asker.id) }, { name }]} />
      <PageTitle title={name}>
        Asked by {asker.name.toLowerCase()}.
      </PageTitle>
      <OnThisPage parts={PARTS}>
        <ActionLine
          actions={edit}
        >
          <Link href={askerHref(slug, asker.id)}>{asker.name}</Link>
          <Link href={topicHref(slug, topic.id)}>{topic.name}</Link>
          <Pill tone={result.tone}>{result.name}</Pill>
          {gaps > 0 && <Pill tone="warn">{plural(gaps, "gap")} to fill in</Pill>}
        </ActionLine>
        <div className={styles.part} id="practise">
          <Practise key={question.id} place={{ product: product.id, topic: topic.id, id: ownId }} answer={answer} knew={knew} asker={asker.name} />
        </div>
        <div className={styles.part}>
          <Section id="same" title="Same topic" aside={`more from ${topic.name}`}>
            {same.length ? (
              <Rows>
                {same.map((other) => (
                  <Row key={other.id} title={other.name} note={other.asker} href={questionHref(slug, other.id)} />
                ))}
              </Rows>
            ) : (
              <Empty>No other questions on this topic yet.</Empty>
            )}
          </Section>
        </div>
        <div className={styles.part}>
          <Section id="notes" title="My notes">
            <Note key={question.id} name={`product/${product.id}/question/${question.id}`} label="My notes" body={note} example="How you'd say it better, who asked, what they cared about…" />
          </Section>
        </div>
        <PreviousNext previous={beside(previous)} next={beside(next)} />
      </OnThisPage>
    </>
  );
}
