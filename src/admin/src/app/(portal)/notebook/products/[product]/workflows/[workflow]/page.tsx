import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductWorkflow } from "@/backend/features/notebook/products/data";
import { WorkflowScreen } from "@/frontend/features/notebook/products/screens/workflow-screen";

export const instant = false;

type Props = PageProps<"/notebook/products/[product]/workflows/[workflow]">;

async function find({ params }: Props) {
  const { product, workflow } = await params;
  return getProductWorkflow(product, workflow);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${found.workflow.name}, ${found.product.name}` : "Not found" };
}

export default async function WorkflowPage(props: Props) {
  return <WorkflowScreen {...((await find(props)) ?? notFound())} />;
}
