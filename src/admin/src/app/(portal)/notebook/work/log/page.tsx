import type { Metadata } from "next";
import { getLog } from "@/backend/features/notebook/work/data";
import { LogScreen } from "@/frontend/features/notebook/work/screens/log-screen";

export const metadata: Metadata = { title: "Log" };
export const instant = false;

export default async function LogPage() {
  return <LogScreen {...await getLog()} />;
}
