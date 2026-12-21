import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan, getPlanFeatures } from "@/backend/features/notebook/plans/data";
import { FeaturesScreen } from "@/frontend/features/notebook/plan/screens/features-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/features">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPlan((await params).plan);
  return { title: found ? `Features, ${found.plan.name}` : "Not found" };
}

export default async function FeaturesPage({ params }: Props) {
  return <FeaturesScreen {...((await getPlanFeatures((await params).plan)) ?? notFound())} />;
}
