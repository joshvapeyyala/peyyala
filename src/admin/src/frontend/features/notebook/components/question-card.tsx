"use client";

// A question: answer out loud, show the answer, then say if you knew it
import { useState, type ReactNode } from "react";
import { RESULT, type Result } from "../learn/states";
import styles from "./question-card.module.css";
import { StateDot } from "./state-dot";

export function QuestionCards({ children }: { children: ReactNode }) {
  return <ul className={styles.questions}>{children}</ul>;
}

const ANSWERS = [
  { name: "Knew it", knew: true },
  { name: "Not yet", knew: false },
];

type QuestionCardProps = {
  id: string;
  question: string;
  /** Who asks it */
  who?: string;
  result: Result;
  /** Your last answer. Null: not tried. */
  knew: boolean | null;
  /** Its Edit button, where it has its own */
  edit?: ReactNode;
  saving: boolean;
  answer: (knew: boolean) => void;
  /** The written answer, if there is one */
  children: ReactNode;
};

export function QuestionCard({ id, question, who, result, knew, edit, saving, answer, children }: QuestionCardProps) {
  const [open, setOpen] = useState(false);
  return (
    <li className={open ? styles.open : undefined} data-item={id}>
      <div className={styles.head}>
        <button type="button" aria-expanded={open} aria-controls={`answer-${id}`} onClick={() => setOpen(!open)}>
          <StateDot state={RESULT[result]} />
          <span>
            {question}
            {who && <small>{who}</small>}
          </span>
          <em>{open ? "Hide answer" : "Show answer"}</em>
        </button>
        {edit}
      </div>
      <div id={`answer-${id}`} className={styles.answer} hidden={!open}>
        {children || <p>No answer written yet.</p>}
        <div className={styles.did} role="group" aria-label="Did you know it?">
          <span>Did you know it?</span>
          {ANSWERS.map((choice) => (
            // Not "disabled" while saving: the button would lose the keyboard
            <button key={choice.name} type="button" aria-pressed={knew === choice.knew} aria-disabled={saving || undefined} onClick={() => !saving && answer(choice.knew)}>
              {choice.name}
            </button>
          ))}
          {result === "due" && <span>It&apos;s been a while: try it again.</span>}
        </div>
      </div>
    </li>
  );
}
