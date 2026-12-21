import type { Metadata } from "next";
import { getPlans } from "@/backend/features/notebook/plans/data";
import { PlansScreen } from "@/frontend/features/notebook/plan/screens/plans-screen";

export const metadata: Metadata = { title: "Plans" };
export const instant = false;

export default async function PlansPage() {
  return <PlansScreen plans={await getPlans()} />;
}
