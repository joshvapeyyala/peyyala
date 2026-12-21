import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan, getPlanDependencies } from "@/backend/features/notebook/plans/data";
import { DependenciesScreen } from "@/frontend/features/notebook/plan/screens/dependencies-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/dependencies">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPlan((await params).plan);
  return { title: found ? `Dependencies, ${found.plan.name}` : "Not found" };
}

export default async function DependenciesPage({ params }: Props) {
  return <DependenciesScreen {...((await getPlanDependencies((await params).plan)) ?? notFound())} />;
}
