import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan, getPlanDesign } from "@/backend/features/notebook/plans/data";
import { DiagramScreen } from "@/frontend/features/notebook/plan/screens/diagram-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/design/diagram">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPlan((await params).plan);
  return { title: found ? `The design, ${found.plan.name}` : "Not found" };
}

export default async function DiagramPage({ params, searchParams }: Props) {
  const [{ plan }, { flow }] = await Promise.all([params, searchParams]);
  const found = (await getPlanDesign(plan)) ?? notFound();
  return <DiagramScreen {...found} flowId={typeof flow === "string" ? flow : undefined} />;
}
