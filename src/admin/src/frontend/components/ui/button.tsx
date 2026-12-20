// A button with words on it. "main" is the one thing to do here; "small" sits beside a heading.
import type { ComponentProps } from "react";
import styles from "./button.module.css";

type Look = "main" | "plain" | "small" | "danger";

export function Button({ look = "plain", ...props }: ComponentProps<"button"> & { look?: Look }) {
  return <button type="button" {...props} className={`${styles.button} ${styles[look]}`} />;
}
