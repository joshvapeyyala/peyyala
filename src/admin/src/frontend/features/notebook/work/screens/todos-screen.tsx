// To do: what's next in your order, then what's waiting, snoozed and done
import Link from "next/link";
import { ActionLine } from "../../../../components/ui/action-line";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import type { Choices } from "../choices";
import { AddTodo } from "../components/todo-forms";
import { TodoRows, type TodoLine } from "../components/todo-rows";
import { statusHref } from "../links";
import { STATUS, type Status } from "../statuses";
import styles from "./todos-screen.module.css";

const DONE_SHOWN = 5;

export function TodosScreen({ upNext, byStatus, choices }: { upNext: TodoLine[]; choices: Choices; byStatus: Record<Status, TodoLine[]> }) {
  const counts = [
    { name: "You can start", count: upNext.length },
    ...(["progress", "todo", "waiting", "snoozed"] as const).map((status) => ({ name: STATUS[status].name, count: byStatus[status].length })),
  ];
  const rest = (["waiting", "snoozed", "done"] as const).filter((status) => byStatus[status].length);

  return (
    <>
      <PageTitle title="To do">
        What to do next, in your order. What&apos;s waiting or snoozed comes back on its own.
      </PageTitle>
      <Counts counts={counts} />
      <ActionLine actions={<AddTodo choices={choices} />}>Move to-dos up or down to set your order.</ActionLine>
      <Section title="Up next" aside={plural(upNext.length, "to-do")}>
        {upNext.length ? <TodoRows todos={upNext} numbered movable /> : <Empty>Nothing to do. Nice.</Empty>}
      </Section>
      {rest.map((status) => {
        const todos = byStatus[status];
        const shown = status === "done" ? todos.slice(0, DONE_SHOWN) : todos;
        return (
          <Section key={status} title={STATUS[status].name} href={statusHref(status)} aside={todos.length}>
            <TodoRows todos={shown} />
            {shown.length < todos.length && (
              <p className={styles.all}>
                <Link href={statusHref(status)}>See all {todos.length} done ›</Link>
              </p>
            )}
          </Section>
        );
      })}
    </>
  );
}
