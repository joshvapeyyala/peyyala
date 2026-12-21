import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan, getPlanCheck } from "@/backend/features/notebook/plans/data";
import { CheckScreen } from "@/frontend/features/notebook/plan/screens/check-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/check">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPlan((await params).plan);
  return { title: found ? `Check, ${found.plan.name}` : "Not found" };
}

export default async function CheckPage({ params }: Props) {
  return <CheckScreen {...((await getPlanCheck((await params).plan)) ?? notFound())} />;
}
