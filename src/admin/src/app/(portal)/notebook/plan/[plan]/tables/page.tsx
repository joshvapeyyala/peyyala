import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan, getPlanTables } from "@/backend/features/notebook/plans/data";
import { TablesScreen } from "@/frontend/features/notebook/plan/screens/tables-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/tables">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPlan((await params).plan);
  return { title: found ? `Tables, ${found.plan.name}` : "Not found" };
}

export default async function TablesPage({ params }: Props) {
  return <TablesScreen {...((await getPlanTables((await params).plan)) ?? notFound())} />;
}
