import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductGroup } from "@/backend/features/notebook/products/data";
import { GroupScreen } from "@/frontend/features/notebook/products/screens/group-screen";

export const instant = false;

type Props = PageProps<"/notebook/products/[product]/workflows/group/[group]">;

async function find({ params }: Props) {
  const { product, group } = await params;
  return getProductGroup(product, "workflowGroups", group);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${found.group.name}, ${found.product.name}` : "Not found" };
}

export default async function WorkflowGroupPage(props: Props) {
  return <GroupScreen kind="workflowGroups" {...((await find(props)) ?? notFound())} />;
}
