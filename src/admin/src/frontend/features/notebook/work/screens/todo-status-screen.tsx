// The to-dos that stand in one place, such as Waiting
import { Trail } from "../../../../components/frame/trail";
import { PageTitle } from "../../../../components/ui/page-title";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty } from "../../../../components/ui/section";
import { TodoRows, type TodoLine } from "../components/todo-rows";
import { statusHref } from "../links";
import { STATUS, statuses, type Status } from "../statuses";

const beside = (status?: Status) => status && { name: STATUS[status].name, href: statusHref(status) };

export function TodoStatusScreen({ status, todos }: { status: Status; todos: TodoLine[] }) {
  const { name, about } = STATUS[status];
  const index = statuses.indexOf(status);
  return (
    <>
      <Trail steps={[{ name }]} />
      <PageTitle title={name}>{about}</PageTitle>
      {todos.length ? <TodoRows todos={todos} numbered={status === "progress" || status === "todo"} /> : <Empty>Nothing here.</Empty>}
      <PreviousNext previous={beside(statuses[index - 1])} next={beside(statuses[index + 1])} />
    </>
  );
}
