import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan, getPlanJobs } from "@/backend/features/notebook/plans/data";
import { JobsScreen } from "@/frontend/features/notebook/plan/screens/jobs-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/jobs">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPlan((await params).plan);
  return { title: found ? `Jobs, ${found.plan.name}` : "Not found" };
}

export default async function JobsPage({ params }: Props) {
  return <JobsScreen {...((await getPlanJobs((await params).plan)) ?? notFound())} />;
}
