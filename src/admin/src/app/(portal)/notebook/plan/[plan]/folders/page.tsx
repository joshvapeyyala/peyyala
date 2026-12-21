import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan, getPlanFolders } from "@/backend/features/notebook/plans/data";
import { FoldersScreen } from "@/frontend/features/notebook/plan/screens/folders-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/folders">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getPlan((await params).plan);
  return { title: found ? `Folders, ${found.plan.name}` : "Not found" };
}

export default async function FoldersPage({ params }: Props) {
  return <FoldersScreen {...((await getPlanFolders((await params).plan)) ?? notFound())} />;
}
