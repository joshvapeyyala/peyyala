import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlanTable } from "@/backend/features/notebook/plans/data";
import { TableScreen } from "@/frontend/features/notebook/plan/screens/table-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/tables/[table]">;

async function find({ params }: Props) {
  const { plan, table } = await params;
  return getPlanTable(plan, table);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${found.table.name}, ${found.plan.name}` : "Not found" };
}

export default async function TablePage(props: Props) {
  return <TableScreen {...((await find(props)) ?? notFound())} />;
}
