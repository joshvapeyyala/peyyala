import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlanApi } from "@/backend/features/notebook/plans/data";
import { ApiScreen } from "@/frontend/features/notebook/plan/screens/api-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/apis/[group]/[api]">;

async function find({ params }: Props) {
  const { plan, group, api } = await params;
  return getPlanApi(plan, group, api);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${found.api.method} ${found.api.path}, ${found.plan.name}` : "Not found" };
}

export default async function ApiPage(props: Props) {
  return <ApiScreen {...((await find(props)) ?? notFound())} />;
}
