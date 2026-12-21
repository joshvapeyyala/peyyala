"use client";

// Facts to check before you say them. Ticking one takes it off the list, with Undo.
import { saveProduct } from "@/backend/features/notebook/products/actions";
import { Icon } from "../../../../components/ui/icon";
import { useSave } from "../../../../components/ui/use-save";
import type { Product } from "../product";
import styles from "./checks.module.css";

export function Checks({ product: { id, checks } }: { product: Product }) {
  const { save, saving } = useSave(saveProduct);
  return (
    <ul className={styles.checks}>
      {checks.map((check, i) => (
        <li key={check}>
          {check}
          {/* Not "disabled" while saving: the button would lose the keyboard */}
          <button
            type="button"
            aria-label={`Checked: ${check}`}
            title="I've checked it"
            aria-disabled={saving || undefined}
            onClick={() => !saving && void save({ id, checks: checks.toSpliced(i, 1) }, { said: "Checked", undo: { id, checks } })}
          >
            <Icon name="check" size={20} />
          </button>
        </li>
      ))}
    </ul>
  );
}
