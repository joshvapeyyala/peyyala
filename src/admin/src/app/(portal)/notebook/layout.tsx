import type { Metadata } from "next";
import { getWorkCounts } from "@/backend/features/notebook/work/data";
import { WithSideList } from "@/frontend/components/frame/side-list";
import { sections } from "@/frontend/features/notebook/sections";
import { workGroups } from "@/frontend/features/notebook/work/links";

export const metadata: Metadata = { title: { default: "Notebook", template: "%s · Notebook" } };
export const instant = false;

export default async function NotebookLayout({ children }: LayoutProps<"/notebook">) {
  return (
    <WithSideList base="/notebook" sections={sections} groups={workGroups(await getWorkCounts())}>
      {children}
    </WithSideList>
  );
}
