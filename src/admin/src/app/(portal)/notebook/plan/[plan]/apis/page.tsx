import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan, getPlanApis } from "@/backend/features/notebook/plans/data";
import { ApisScreen } from "@/frontend/features/notebook/plan/screens/apis-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/apis">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPlan((await params).plan);
  return { title: found ? `APIs, ${found.plan.name}` : "Not found" };
}

export default async function ApisPage({ params }: Props) {
  return <ApisScreen {...((await getPlanApis((await params).plan)) ?? notFound())} />;
}
