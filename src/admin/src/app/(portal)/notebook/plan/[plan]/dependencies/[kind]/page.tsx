import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlanDependencyKind } from "@/backend/features/notebook/plans/data";
import { DEPENDENCY_KINDS } from "@/frontend/features/notebook/plan/dependencies";
import { DependencyKindScreen } from "@/frontend/features/notebook/plan/screens/dependency-kind-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/dependencies/[kind]">;

async function find({ params }: Props) {
  const { plan, kind } = await params;
  return getPlanDependencyKind(plan, kind);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${DEPENDENCY_KINDS[found.kind].short}, ${found.plan.name}` : "Not found" };
}

export default async function DependencyKindPage(props: Props) {
  return <DependencyKindScreen {...((await find(props)) ?? notFound())} />;
}
