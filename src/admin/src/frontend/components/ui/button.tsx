// A button with words on it. "main" is the one thing to do here; "small" sits beside a heading.
import Link from "next/link";
import type { ComponentProps } from "react";
import styles from "./button.module.css";

type Look = "main" | "plain" | "small" | "danger";

export function Button({ look = "plain", ...props }: ComponentProps<"button"> & { look?: Look }) {
  return <button type="button" {...props} className={`${styles.button} ${styles[look]}`} />;
}

/** Looks like a button, but goes somewhere */
export function ButtonLink({ look = "plain", ...props }: ComponentProps<typeof Link> & { look?: Look }) {
  return <Link {...props} className={`${styles.button} ${styles[look]}`} />;
}
