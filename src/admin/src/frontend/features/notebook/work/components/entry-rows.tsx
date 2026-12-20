// Log entries in a list, with the to-do each was for
import Link from "next/link";
import { Row, Rows } from "../../../../components/ui/rows";
import { formatDay } from "../../../../lib/format";
import { entryHref, todoCode, todoHref } from "../links";

export type EntryLine = { id: string; day: string; title: string; why?: string | null; todo?: { no: number } };

export function EntryRows({ entries }: { entries: EntryLine[] }) {
  return (
    <Rows>
      {entries.map(({ id, day, title, why, todo }) => (
        <Row key={id} item={id} code={formatDay(day)} title={title} note={why} href={entryHref(id)}>
          {todo && <Link href={todoHref(todo.no)}>{todoCode(todo.no)}</Link>}
        </Row>
      ))}
    </Rows>
  );
}
