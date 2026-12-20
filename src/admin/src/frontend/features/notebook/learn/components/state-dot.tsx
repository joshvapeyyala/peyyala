// A small dot in the colour of how you're doing, said in words for screen readers
import type { Tone } from "../../../../components/ui/pill";
import styles from "./state-dot.module.css";

export function StateDot({ state }: { state: { name: string; tone: Tone } }) {
  return <i className={`${styles.dot} ${styles[state.tone]}`} role="img" aria-label={state.name} title={state.name} />;
}
