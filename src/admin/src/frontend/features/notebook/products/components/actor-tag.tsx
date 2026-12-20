// Who does a step, in their own colour. The colour goes by their place in the list.
import styles from "./actor-tag.module.css";

const COLOURS = ["c0", "c1", "c2", "c3", "c4", "c5"];

export function ActorTag({ actors, id }: { actors: { id: string; name: string }[]; id: string }) {
  const index = actors.findIndex((actor) => actor.id === id);
  return <span className={`${styles.tag} ${styles[COLOURS[Math.max(index, 0) % COLOURS.length]]}`}>{actors[index]?.name ?? "Someone"}</span>;
}
