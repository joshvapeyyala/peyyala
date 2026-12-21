import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductWorkflows } from "@/backend/features/notebook/products/data";
import { WorkflowsScreen } from "@/frontend/features/notebook/products/screens/workflows-screen";

export const instant = false;

type Props = PageProps<"/notebook/products/[product]/workflows">;

async function find({ params }: Props) {
  const { product } = await params;
  return getProductWorkflows(product);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `Workflows, ${found.product.name}` : "Not found" };
}

export default async function WorkflowsPage(props: Props) {
  return <WorkflowsScreen {...((await find(props)) ?? notFound())} />;
}
