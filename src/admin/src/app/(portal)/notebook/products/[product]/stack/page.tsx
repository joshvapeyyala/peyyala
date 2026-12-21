import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductStack } from "@/backend/features/notebook/products/data";
import { StackScreen } from "@/frontend/features/notebook/products/screens/stack-screen";

export const instant = false;

type Props = PageProps<"/notebook/products/[product]/stack">;

async function find({ params }: Props) {
  const { product } = await params;
  return getProductStack(product);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `Stack, ${found.product.name}` : "Not found" };
}

export default async function StackPage(props: Props) {
  return <StackScreen {...((await find(props)) ?? notFound())} />;
}
