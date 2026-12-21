// What a step of a plan is for: a sentence or two, then a line for each rule
import type { ReactNode } from "react";
import styles from "./about-step.module.css";

export function AboutStep({ lead, rules }: { lead: ReactNode; rules: { name: string; says: string }[] }) {
  return (
    <section className={styles.about} aria-label="What this step is for">
      <small>What this step is for</small>
      <p>{lead}</p>
      <ul>
        {rules.map((rule) => (
          <li key={rule.name}>
            <b>{rule.name}</b> {rule.says}
          </li>
        ))}
      </ul>
    </section>
  );
}
