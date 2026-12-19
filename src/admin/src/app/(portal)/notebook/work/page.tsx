import type { Metadata } from "next";
import { getWorkOverview } from "@/backend/features/notebook/work/data";
import { OverviewScreen } from "@/frontend/features/notebook/work/screens/overview-screen";

export const metadata: Metadata = { title: "Work" };
export const instant = false;

export default async function WorkPage() {
  return <OverviewScreen work={await getWorkOverview()} />;
}
