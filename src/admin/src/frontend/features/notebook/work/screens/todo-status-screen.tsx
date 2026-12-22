// The to-dos that stand in one place, such as Waiting
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { PageTitle } from "../../../../components/ui/page-title";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import type { Choices } from "../choices";
import { AddTodo } from "../components/todo-forms";
import { TodoRows, type TodoLine } from "../components/todo-rows";
import { statusHref } from "../links";
import { STATUS, statuses, type Status } from "../statuses";

const beside = (status?: Status) => status && { name: STATUS[status].name, href: statusHref(status) };

export function TodoStatusScreen({ status, todos, choices }: { status: Status; todos: TodoLine[]; choices: Choices }) {
  const { name, about } = STATUS[status];
  const yours = status === "progress" || status === "todo";
  const index = statuses.indexOf(status);
  return (
    <>
      <Trail steps={[{ name }]} />
      <PageTitle title={name}>{about}</PageTitle>
      <ActionLine actions={yours && <AddTodo choices={choices} started={status === "progress"} />}>{plural(todos.length, "to-do")}</ActionLine>
      {todos.length ? <TodoRows todos={todos} numbered={yours} /> : <Empty>Nothing here.</Empty>}
      <PreviousNext previous={beside(statuses[index - 1])} next={beside(statuses[index + 1])} />
    </>
  );
}
