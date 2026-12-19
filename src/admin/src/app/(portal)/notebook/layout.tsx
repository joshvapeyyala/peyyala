import type { Metadata } from "next";
import { WithSideList } from "@/frontend/components/frame/side-list";
import { sections } from "@/frontend/features/notebook/sections";

export const metadata: Metadata = { title: { default: "Notebook", template: "%s · Notebook" } };

export default function NotebookLayout({ children }: LayoutProps<"/notebook">) {
  return (
    <WithSideList base="/notebook" sections={sections}>
      {children}
    </WithSideList>
  );
}
