import type { Metadata } from "next";
import { getLearnOverview } from "@/backend/features/notebook/learn/overview";
import { OverviewScreen } from "@/frontend/features/notebook/learn/screens/overview-screen";

export const metadata: Metadata = { title: "Learn" };
export const instant = false;

export default async function LearnPage() {
  return <OverviewScreen learn={await getLearnOverview()} />;
}
