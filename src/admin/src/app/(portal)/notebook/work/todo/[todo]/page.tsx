import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTodo } from "@/backend/features/notebook/work/data";
import { TodoScreen } from "@/frontend/features/notebook/work/screens/todo-screen";

export const instant = false;

type Props = PageProps<"/notebook/work/todo/[todo]">;

/** The address is the to-do's code: TD-9 */
const find = async ({ params }: Props) => getTodo(Number(/^TD-(\d+)$/i.exec((await params).todo)?.[1]));

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.todo.title ?? "Not found" };
}

export default async function TodoPage(props: Props) {
  return <TodoScreen {...((await find(props)) ?? notFound())} />;
}
