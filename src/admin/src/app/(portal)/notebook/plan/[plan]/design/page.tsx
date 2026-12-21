import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan, getPlanDesignOverview } from "@/backend/features/notebook/plans/data";
import { DesignScreen } from "@/frontend/features/notebook/plan/screens/design-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/design">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPlan((await params).plan);
  return { title: found ? `System design, ${found.plan.name}` : "Not found" };
}

export default async function DesignPage({ params }: Props) {
  return <DesignScreen {...((await getPlanDesignOverview((await params).plan)) ?? notFound())} />;
}
