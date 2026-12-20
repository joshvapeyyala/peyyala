// A plan has its own side list, with its own pages
import { notFound } from "next/navigation";
import { getPlan } from "@/backend/features/notebook/plans/data";
import { WithSideList } from "@/frontend/components/frame/side-list";
import { planSection, PLANS_PAGE } from "@/frontend/features/notebook/plan/links";

export const instant = false;

export default async function PlanLayout({ params, children }: LayoutProps<"/notebook/plan/[plan]">) {
  const plan = (await getPlan((await params).plan)) ?? notFound();
  return (
    <WithSideList base={PLANS_PAGE} sections={[planSection(plan)]} kind={{ name: "Plan", all: "All plans" }}>
      {children}
    </WithSideList>
  );
}
