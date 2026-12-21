import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan, getPlanSettings } from "@/backend/features/notebook/plans/data";
import { SettingsScreen } from "@/frontend/features/notebook/plan/screens/settings-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/settings">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPlan((await params).plan);
  return { title: found ? `Settings, ${found.plan.name}` : "Not found" };
}

export default async function SettingsPage({ params }: Props) {
  return <SettingsScreen {...((await getPlanSettings((await params).plan)) ?? notFound())} />;
}
