import type { Metadata } from "next";
import { getLearnCounts } from "@/backend/features/notebook/learn/data";
import { getWorkCounts } from "@/backend/features/notebook/work/data";
import { WithSideList } from "@/frontend/components/frame/side-list";
import { learnGroups } from "@/frontend/features/notebook/learn/links";
import { sections } from "@/frontend/features/notebook/sections";
import { workGroups } from "@/frontend/features/notebook/work/links";

export const metadata: Metadata = { title: { default: "Notebook", template: "%s · Notebook" } };
export const instant = false;

export default async function NotebookLayout({ children }: LayoutProps<"/notebook">) {
  const [learn, work] = await Promise.all([getLearnCounts(), getWorkCounts()]);
  return (
    <WithSideList base="/notebook" sections={sections} groups={{ ...learnGroups(learn), ...workGroups(work) }}>
      {children}
    </WithSideList>
  );
}
