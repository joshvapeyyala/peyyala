import type { Metadata } from "next";
import { getTodos } from "@/backend/features/notebook/work/data";
import { TodosScreen } from "@/frontend/features/notebook/work/screens/todos-screen";

export const metadata: Metadata = { title: "To do" };
export const instant = false;

export default async function TodosPage() {
  return <TodosScreen {...await getTodos()} />;
}
