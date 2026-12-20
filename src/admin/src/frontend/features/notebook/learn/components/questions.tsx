"use client";

// A topic's questions: answer out loud, show the answer, then say if you knew it
import { useState } from "react";
import { deleteQuestion, recordAnswer, saveQuestion } from "@/backend/features/notebook/learn/actions";
import { textOf, type Field } from "../../../../components/ui/fields";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { useNotice } from "../../../../components/ui/notice";
import { useAdded } from "../../../../components/ui/use-added";
import { send, useSave } from "../../../../components/ui/use-save";
import { Words } from "../../../../components/ui/words";
import { RESULT, type Result } from "../states";
import styles from "./questions.module.css";
import { StateDot } from "./state-dot";

export type Question = { id: string; question: string; answer: string | null; knew: boolean | null; result: Result };

const fields = ({ question, answer }: Pick<Question, "question" | "answer">): Field[] => [
  { kind: "text", name: "question", label: "The question", value: question, max: 200, example: "e.g. What happens when you type a URL?" },
  { kind: "words", name: "answer", label: "How you'd answer", value: answer, rows: 6 },
];
const read = (form: FormData) => ({ question: textOf(form, "question"), answer: textOf(form, "answer") });

export function AddQuestion({ topicId }: { topicId: string }) {
  const added = useAdded();

  async function add(form: FormData) {
    const answer = await send(saveQuestion, { topicId, ...read(form) });
    if (answer.hasError) return answer;
    const { id } = answer.data;
    added("Added the question", undefined, () => send(deleteQuestion, { id }));
    return answer;
  }

  return (
    <FormButton look="small" title="Add a question" about="Something an interviewer could ask about this topic." fields={fields({ question: "", answer: null })} action="Add question" save={add}>
      <Icon name="plus" size={13} /> Add question
    </FormButton>
  );
}

const ANSWERS = [
  { name: "Knew it", knew: true },
  { name: "Not yet", knew: false },
];

function QuestionCard({ item }: { item: Question }) {
  const [open, setOpen] = useState(false);
  const { save: saveEdit } = useSave(saveQuestion);
  const { save: saveAnswer, saving } = useSave(recordAnswer);
  const { removeSoon } = useNotice();
  const { id, question, answer, knew, result } = item;

  return (
    <li className={open ? styles.open : undefined} data-item={id}>
      <div className={styles.head}>
        <button type="button" aria-expanded={open} aria-controls={`answer-${id}`} onClick={() => setOpen(!open)}>
          <StateDot state={RESULT[result]} />
          <span>{question}</span>
          <em>{open ? "Hide answer" : "Show answer"}</em>
        </button>
        <FormButton
          look="small"
          label={`Edit the question: ${question}`}
          title="Edit the question"
          fields={fields(item)}
          save={(form) => saveEdit({ id, ...read(form) }, { said: "Saved the question", undo: { id, question, answer } })}
          remove={{ name: "Delete question", run: () => removeSoon({ item: id, text: "Deleted the question", remove: () => send(deleteQuestion, { id }) }) }}
        >
          Edit
        </FormButton>
      </div>
      <div id={`answer-${id}`} className={styles.answer} hidden={!open}>
        {answer ? <Words>{answer}</Words> : <p>No answer written yet.</p>}
        <div className={styles.did} role="group" aria-label="Did you know it?">
          <span>Did you know it?</span>
          {ANSWERS.map((choice) => (
            // Not "disabled" while saving: the button would lose the keyboard
            <button key={choice.name} type="button" aria-pressed={knew === choice.knew} aria-disabled={saving || undefined} onClick={() => !saving && void saveAnswer({ kind: "question", id, knew: choice.knew })}>
              {choice.name}
            </button>
          ))}
          {result === "due" && <span>It&apos;s been a while: try it again.</span>}
        </div>
      </div>
    </li>
  );
}

export function Questions({ questions }: { questions: Question[] }) {
  return (
    <ul className={styles.questions}>
      {questions.map((item) => (
        <QuestionCard key={item.id} item={item} />
      ))}
    </ul>
  );
}
