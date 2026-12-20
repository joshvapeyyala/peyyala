// A plan's pages that aren't built yet. One with its own folder wins over
// this one. Delete it with the last one.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlan } from "@/backend/features/notebook/plans/data";
import { Trail } from "@/frontend/components/frame/trail";
import { findPlanPage, planHref } from "@/frontend/features/notebook/plan/links";
import { NotBuiltScreen } from "@/frontend/features/notebook/screens/not-built-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/[...page]">;

async function find({ params }: Props) {
  const { plan, page } = await params;
  const found = await getPlan(plan);
  const place = findPlanPage(page);
  return found && place && { plan: found.plan, page: place };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${found.page.name}, ${found.plan.name}` : "Not found" };
}

export default async function NotBuiltPage(props: Props) {
  const { plan, page } = (await find(props)) ?? notFound();
  return (
    <>
      <Trail steps={[{ name: plan.name, href: planHref(plan.slug) }, { name: page.name }]} />
      <NotBuiltScreen name={page.name} />
    </>
  );
}
