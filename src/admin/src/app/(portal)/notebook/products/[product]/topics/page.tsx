import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductTopics } from "@/backend/features/notebook/products/data";
import { TopicsScreen } from "@/frontend/features/notebook/products/screens/topics-screen";

export const instant = false;

type Props = PageProps<"/notebook/products/[product]/topics">;

async function find({ params }: Props) {
  const { product } = await params;
  return getProductTopics(product);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `Topics, ${found.product.name}` : "Not found" };
}

export default async function TopicsPage(props: Props) {
  return <TopicsScreen {...((await find(props)) ?? notFound())} />;
}
