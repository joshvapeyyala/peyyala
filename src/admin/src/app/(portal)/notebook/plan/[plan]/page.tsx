import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan, getPlanOverview } from "@/backend/features/notebook/plans/data";
import { PlanScreen } from "@/frontend/features/notebook/plan/screens/plan-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getPlan((await params).plan))?.plan.name ?? "Not found" };
}

export default async function PlanPage({ params }: Props) {
  return <PlanScreen {...((await getPlanOverview((await params).plan)) ?? notFound())} />;
}
