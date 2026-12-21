import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlanArea } from "@/backend/features/notebook/plans/data";
import { ALL_FEATURES } from "@/frontend/features/notebook/plan/links";
import { AreaScreen } from "@/frontend/features/notebook/plan/screens/area-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/features/[area]">;

/** The area, or every area for "all". Nothing when there's no such area. */
async function find({ params }: Props) {
  const { plan, area } = await params;
  return getPlanArea(plan, area === ALL_FEATURES ? undefined : area);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${found.area?.name ?? "All features"}, ${found.plan.name}` : "Not found" };
}

export default async function AreaPage(props: Props) {
  return <AreaScreen {...((await find(props)) ?? notFound())} />;
}
