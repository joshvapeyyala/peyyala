import type { Metadata } from "next";
import { getTopics } from "@/backend/features/notebook/learn/data";
import { TopicsScreen } from "@/frontend/features/notebook/learn/screens/topics-screen";

export const metadata: Metadata = { title: "Topics" };
export const instant = false;

export default async function TopicsPage() {
  return <TopicsScreen {...await getTopics()} />;
}
