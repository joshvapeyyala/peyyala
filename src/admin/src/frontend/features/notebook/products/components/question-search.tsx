"use client";

// Find a question, or something in an answer. While you look, what matches
// takes the place of the cards.
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ActionLine } from "../../../../components/ui/action-line";
import { Icon } from "../../../../components/ui/icon";
import { plural } from "../../../../lib/format";
import { questionHref } from "../links";
import styles from "./question-search.module.css";

type Line = { id: string; question: string; answer: string | null; asker: string; topic: string };

export function QuestionSearch({ slug, questions, action, children }: { slug: string; questions: Line[]; /** The page's Add, at the end of the line */ action: ReactNode; children: ReactNode }) {
  const [text, setText] = useState("");
  const looking = text.trim().toLowerCase();
  const found = looking ? questions.filter(({ question, answer }) => `${question} ${answer ?? ""}`.toLowerCase().includes(looking)) : [];
  return (
    <>
      <ActionLine actions={action}>
        <label className={styles.find}>
          <Icon name="search" size={16} />
          <input type="search" value={text} onChange={(event) => setText(event.target.value)} placeholder="Find a question or something in an answer" aria-label="Find in questions" autoComplete="off" />
        </label>
      </ActionLine>
      {looking ? (
        <div className={styles.found}>
          <p role="status">{found.length ? `${plural(found.length, "question")} mention “${text.trim()}”` : `Nothing mentions “${text.trim()}”`}</p>
          {found.map(({ id, question, answer, asker, topic }) => (
            <Link key={id} href={questionHref(slug, id)}>
              <b>{question}</b>
              <small>
                {asker} · {topic}
              </small>
              {answer && <span>{answer.replace(/[[\]]/g, "")}</span>}
            </Link>
          ))}
        </div>
      ) : (
        children
      )}
    </>
  );
}
