// A form's boxes, made from a list. Each is named, so a form is read with FormData.
import type { ReactNode } from "react";
import styles from "./fields.module.css";

type Option = { id: string; name: string };

export type Field = { name: string; label: string; /** Beside the label, e.g. "optional" */ hint?: string; /** Half the width, beside the next one */ half?: boolean } & (
  | { kind: "text"; value?: string | null; max?: number; example?: string }
  | { kind: "words"; value?: string | null; rows?: number; example?: string }
  | { kind: "day"; value?: string | null }
  | { kind: "choice"; value?: string | null; options: Option[]; /** Adds a first choice for nothing */ none?: string }
  | {
      kind: "picks";
      value: string[];
      groups: { name: string; options: { id: string; name: ReactNode }[] }[];
      /** When there's nothing to pick */ empty: string;
      /** One a line in a box that scrolls, for a long list; chips side by side otherwise */ list?: boolean;
    }
  /** One of a few, as buttons side by side. An option with id "" means nothing. */
  | { kind: "segments"; value: string | null; options: Option[] }
  /** More boxes, folded away until opened. It opens by itself when one of them is wrong. */
  | { kind: "fold"; about?: string; fields: Field[] }
);

function Box({ field, wrong }: { field: Extract<Field, { kind: "text" | "words" | "day" | "choice" }>; wrong: boolean }) {
  const shared = { name: field.name, defaultValue: field.value ?? "", "aria-invalid": wrong || undefined, className: styles.box };
  if (field.kind === "words") return <textarea {...shared} rows={field.rows ?? 3} placeholder={field.example} />;
  if (field.kind === "day") return <input {...shared} type="date" />;
  if (field.kind === "text") return <input {...shared} type="text" maxLength={field.max} placeholder={field.example} autoComplete="off" />;
  return (
    <select {...shared}>
      {field.none && <option value="">{field.none}</option>}
      {field.options.map(({ id, name }) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </select>
  );
}

function Picks({ field }: { field: Extract<Field, { kind: "picks" }> }) {
  if (!field.groups.length) return <p className={styles.empty}>{field.empty}</p>;
  const groups = field.groups.map((group) => (
    <fieldset key={group.name} className={field.list ? styles.pickList : styles.picks}>
      {group.name && <legend>{group.name}</legend>}
      {group.options.map(({ id, name }) => (
        <label key={id}>
          <input type="checkbox" name={field.name} value={id} defaultChecked={field.value.includes(id)} />
          {name}
        </label>
      ))}
    </fieldset>
  ));
  return field.list ? <div className={styles.pickBox}>{groups}</div> : groups;
}

function Segments({ field }: { field: Extract<Field, { kind: "segments" }> }) {
  return (
    <span className={styles.segments}>
      {field.options.map(({ id, name }) => (
        <label key={id}>
          <input type="radio" name={field.name} value={id} defaultChecked={(field.value ?? "") === id} />
          {name}
        </label>
      ))}
    </span>
  );
}

/** Every box's name, also inside folds */
const namesIn = (fields: Field[]): string[] => fields.flatMap((field) => (field.kind === "fold" ? namesIn(field.fields) : [field.name]));

export function Fields({ fields, problem }: { fields: Field[]; problem?: { field?: string } }) {
  return (
    <div className={styles.fields}>
      {fields.map((field) =>
        field.kind === "fold" ? (
          <details key={field.name} className={styles.fold} open={Boolean(problem?.field && namesIn(field.fields).includes(problem.field)) || undefined}>
            <summary>
              {field.label} {field.hint && <i>{field.hint}</i>}
            </summary>
            {field.about && <p className={styles.about}>{field.about}</p>}
            <Fields fields={field.fields} problem={problem} />
          </details>
        ) : field.kind === "segments" ? (
          <div key={field.name} role="radiogroup" aria-label={field.label} className={`${styles.field} ${field.half ? styles.half : ""}`}>
            <span>
              {field.label} {field.hint && <i>{field.hint}</i>}
            </span>
            <Segments field={field} />
          </div>
        ) : field.kind === "picks" ? (
          <div key={field.name} className={styles.field}>
            {/* Alone in a pop-up, its title names it */}
            {fields.length > 1 && (
              <span>
                {field.label} {field.hint && <i>{field.hint}</i>}
              </span>
            )}
            <Picks field={field} />
          </div>
        ) : (
          <label key={field.name} className={`${styles.field} ${field.half ? styles.half : ""}`}>
            <span>
              {field.label} {field.hint && <i>{field.hint}</i>}
            </span>
            <Box field={field} wrong={problem?.field === field.name} />
          </label>
        ),
      )}
    </div>
  );
}

/** One box of a sent form, as text */
export const textOf = (form: FormData, name: string) => String(form.get(name) ?? "");
