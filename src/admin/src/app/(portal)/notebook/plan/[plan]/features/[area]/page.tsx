import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlanArea } from "@/backend/features/notebook/plans/data";
import { AreaScreen } from "@/frontend/features/notebook/plan/screens/area-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/features/[area]">;

async function find({ params }: Props) {
  const { plan, area } = await params;
  return getPlanArea(plan, area);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${found.area.name}, ${found.plan.name}` : "Not found" };
}

export default async function AreaPage(props: Props) {
  return <AreaScreen {...((await find(props)) ?? notFound())} />;
}
