// What the dots mean, in a line
import type { Tone } from "../../../components/ui/pill";
import { StateDot } from "./state-dot";
import styles from "./state-key.module.css";

export function StateKey({ states }: { states: { name: string; tone: Tone }[] }) {
  return (
    <ul className={styles.key}>
      {states.map((state) => (
        <li key={state.name}>
          <StateDot state={state} />
          <span aria-hidden="true">{state.name}</span>
        </li>
      ))}
    </ul>
  );
}
