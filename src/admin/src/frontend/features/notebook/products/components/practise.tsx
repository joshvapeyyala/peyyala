"use client";

// A question on its own page: answer it out loud, show the answer, then say if you knew it
import { useState } from "react";
import { recordProductAnswer } from "@/backend/features/notebook/products/topics/actions";
import { useSave } from "../../../../components/ui/use-save";
import { Written } from "./written";
import styles from "./practise.module.css";

type PractiseProps = { place: { product: string; topic: string; id: string }; answer: string | null; knew: boolean | null; /** Who asks it, to say it to */ asker: string };

const ANSWERS = [
  { name: "Knew it", knew: true },
  { name: "Not yet", knew: false },
];

export function Practise({ place, answer, knew, asker }: PractiseProps) {
  const [shown, setShown] = useState(false);
  const { save, saving } = useSave(recordProductAnswer);
  if (!shown) {
    return (
      <div className={styles.box}>
        <h2>Answer it out loud first</h2>
        <p>Say it as you would to {asker.toLowerCase()}, then check.</p>
        <button type="button" className={styles.show} onClick={() => setShown(true)}>
          Show the answer
        </button>
      </div>
    );
  }
  return (
    <div className={styles.box}>
      <h2>The answer</h2>
      {answer ? <Written text={answer} /> : <p>No answer written yet.</p>}
      <div className={styles.did} role="group" aria-label="Did you know it?">
        <span>Did you know it?</span>
        {ANSWERS.map((choice) => (
          // Not "disabled" while saving: the button would lose the keyboard
          <button key={choice.name} type="button" aria-pressed={knew === choice.knew} aria-disabled={saving || undefined} onClick={() => !saving && save({ ...place, knew: choice.knew })}>
            {choice.name}
          </button>
        ))}
        <button type="button" className={styles.hide} onClick={() => setShown(false)}>
          Hide the answer
        </button>
      </div>
    </div>
  );
}
