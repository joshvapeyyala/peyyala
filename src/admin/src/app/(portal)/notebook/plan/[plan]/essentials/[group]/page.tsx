import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPlanEssentials } from "@/backend/features/notebook/plans/data";
import { ALL_ESSENTIALS } from "@/frontend/features/notebook/plan/links";
import { EssentialGroupScreen } from "@/frontend/features/notebook/plan/screens/essential-group-screen";

export const instant = false;

type Props = PageProps<"/notebook/plan/[plan]/essentials/[group]">;

/** The group, or every group for "all". Nothing when there's no such group. */
async function load({ params }: Props) {
  const { plan, group } = await params;
  const found = await getPlanEssentials(plan);
  const one = found?.groups.find(({ id }) => id === group);
  return found && (group === ALL_ESSENTIALS || one) ? { ...found, group: one } : undefined;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await load(props);
  return { title: found ? `${found.group?.name ?? "All essentials"}, ${found.plan.name}` : "Not found" };
}

export default async function EssentialGroupPage(props: Props) {
  return <EssentialGroupScreen {...((await load(props)) ?? notFound())} />;
}
