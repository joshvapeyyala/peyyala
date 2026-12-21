import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlanApiGroup } from "@/backend/features/notebook/plans/data";
import { ApiGroupScreen } from "@/frontend/features/notebook/plan/screens/api-group-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/apis/[group]">;

async function find({ params }: Props) {
  const { plan, group } = await params;
  return getPlanApiGroup(plan, group);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${found.group.name}, ${found.plan.name}` : "Not found" };
}

export default async function ApiGroupPage(props: Props) {
  return <ApiGroupScreen {...((await find(props)) ?? notFound())} />;
}
