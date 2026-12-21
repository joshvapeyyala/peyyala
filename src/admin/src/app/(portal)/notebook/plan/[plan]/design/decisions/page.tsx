import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan, getPlanDesign } from "@/backend/features/notebook/plans/data";
import { DecisionsScreen } from "@/frontend/features/notebook/plan/screens/decisions-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/design/decisions">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPlan((await params).plan);
  return { title: found ? `Key decisions, ${found.plan.name}` : "Not found" };
}

export default async function DecisionsPage({ params }: Props) {
  const { plan, design } = (await getPlanDesign((await params).plan)) ?? notFound();
  return <DecisionsScreen plan={plan} decisions={design.decisions} />;
}
