import type { Metadata } from "next";
import { Dashboard } from "@/admin/dashboard/dashboard";
import { env } from "@/shared/env";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return <Dashboard buildCommit={env.buildCommit} />;
}
