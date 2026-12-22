// Plan, Products and Learn: a card each, with the one thing worth knowing today
import Link from "next/link";
import type { ReactNode } from "react";
import { Section } from "../../../../components/ui/section";
import { Words } from "../../../../components/ui/words";
import { plural } from "../../../../lib/format";
import { PRACTICE_PAGE, topicHref } from "../../learn/links";
import { CHECK_TO_DO, type CheckId } from "../../plan/check";
import { planHref, PLANS_PAGE } from "../../plan/links";
import { productHref, PRODUCTS_PAGE } from "../../products/links";
import { STATUS, type Status } from "../../products/product";
import styles from "./section-cards.module.css";

export type PlanStart = { slug: string; name: string; parts: number; planned: number; first?: { id: CheckId; count: number; name: string; unsafe: boolean } };
export type ProductLine = { slug: string; name: string; emoji: string; status: Status; /** Facts to check before you say them */ checks: number };
export type LearnToday = { question?: { question: string; answer: string | null; from: { id: string; name: string } }; knew: number; all: number };

function Card({ title, href, more, children }: { title: string; href: string; more: string; children: ReactNode }) {
  return (
    <Section title={title} action={<Link href={href}>{more} ›</Link>}>
      <div className={styles.card}>{children}</div>
    </Section>
  );
}

export function SectionCards({ plans, products, learn }: { plans: PlanStart[]; products: ProductLine[]; learn: LearnToday }) {
  const facts = products.reduce((sum, { checks }) => sum + checks, 0);
  const { question, knew, all } = learn;
  return (
    <div className={styles.cards}>
      <Card title="Plan" href={PLANS_PAGE} more="All plans">
        <h3>{!plans.length ? "No plans yet." : plans.some(({ first }) => first) ? "Where to start in each plan." : "Every plan is ready to build."}</h3>
        <ul>
          {plans.map(({ slug, name, parts, planned, first }) => (
            <li key={slug}>
              <Link href={planHref(slug)} className={styles.plan}>
                <b>{name}</b>
                <small>
                  {planned} of {parts} parts planned
                </small>
                <span className={styles.strip} aria-hidden="true">
                  {Array.from({ length: parts }, (_, i) => (
                    <i key={i} className={i < planned ? styles.on : undefined} />
                  ))}
                </span>
                <span className={styles.first}>
                  {first ? CHECK_TO_DO[first.id](first.count, first.name) : "Ready to build"}
                  {first?.unsafe && <strong>Safety</strong>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Products" href={PRODUCTS_PAGE} more="All products">
        <h3>{!products.length ? "No products yet." : facts ? `${plural(facts, "fact")} to check before you say them.` : "Every fact is checked."}</h3>
        <ul>
          {products.map(({ slug, name, emoji, status, checks }) => (
            <li key={slug}>
              <Link href={productHref(slug)} className={styles.product}>
                <span aria-hidden="true">{emoji}</span>
                <b>{name}</b>
                <small>{checks ? `${checks} to check` : STATUS[status].name}</small>
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Learn" href={PRACTICE_PAGE} more="Practise">
        {question ? (
          <>
            <Link href={topicHref(question.from.id)} className={styles.topic}>
              {question.from.name}
            </Link>
            <h3>{question.question}</h3>
            {/* A new question opens closed */}
            <details key={question.question}>
              <summary>See the answer</summary>
              <Words>{question.answer ?? ""}</Words>
            </details>
          </>
        ) : (
          <h3>No questions to answer yet.</h3>
        )}
        {all > 0 && (
          <p className={styles.knew}>
            <span aria-hidden="true">
              <i style={{ width: `${(knew / all) * 100}%` }} />
            </span>
            {knew} of {all} you can answer
          </p>
        )}
      </Card>
    </div>
  );
}
