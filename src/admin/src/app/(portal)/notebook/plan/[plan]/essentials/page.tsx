import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan, getPlanEssentials } from "@/backend/features/notebook/plans/data";
import { EssentialsScreen } from "@/frontend/features/notebook/plan/screens/essentials-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/essentials">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPlan((await params).plan);
  return { title: found ? `Essentials, ${found.plan.name}` : "Not found" };
}

export default async function EssentialsPage({ params }: Props) {
  return <EssentialsScreen {...((await getPlanEssentials((await params).plan)) ?? notFound())} />;
}
