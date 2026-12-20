import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTodos } from "@/backend/features/notebook/work/data";
import { TodoStatusScreen } from "@/frontend/features/notebook/work/screens/todo-status-screen";
import { isStatus, STATUS } from "@/frontend/features/notebook/work/statuses";

export const instant = false;

type Props = PageProps<"/notebook/work/todo/status/[status]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { status } = await params;
  return { title: isStatus(status) ? STATUS[status].name : "Not found" };
}

export default async function TodoStatusPage({ params }: Props) {
  const { status } = await params;
  const { byStatus, choices } = await getTodos();
  if (!isStatus(status)) notFound();
  return <TodoStatusScreen status={status} todos={byStatus[status]} choices={choices} />;
}
