// An API in a line: its method's pill, then its path (a server action's name)
import { Pill } from "../../../../components/ui/pill";
import { METHODS, type Method } from "../apis";
import styles from "./api-chip.module.css";

export function ApiChip({ method, path }: { method: Method; path: string }) {
  return (
    <span className={styles.chip}>
      <span className={styles.method}>
        <Pill tone={METHODS[method].tone}>{method}</Pill>
      </span>
      <code>{path}</code>
    </span>
  );
}
