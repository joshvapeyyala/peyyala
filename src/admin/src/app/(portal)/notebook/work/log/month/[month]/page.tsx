import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLog } from "@/backend/features/notebook/work/data";
import { LogMonthScreen } from "@/frontend/features/notebook/work/screens/log-screen";
import { formatMonth } from "@/frontend/lib/format";

export const instant = false;

type Props = PageProps<"/notebook/work/log/month/[month]">;

async function find({ params }: Props) {
  const { month } = await params;
  const { months } = await getLog();
  return { months, index: months.findIndex((found) => found.month === month) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { months, index } = await find(props);
  return { title: index < 0 ? "Not found" : formatMonth(months[index].month) };
}

export default async function LogMonthPage(props: Props) {
  const found = await find(props);
  if (found.index < 0) notFound();
  return <LogMonthScreen {...found} />;
}
