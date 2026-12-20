import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductTopic } from "@/backend/features/notebook/products/data";
import { TopicScreen } from "@/frontend/features/notebook/products/screens/topic-screen";

export const instant = false;

type Props = PageProps<"/notebook/products/[product]/topics/[topic]">;

async function find({ params }: Props) {
  const { product, topic } = await params;
  return getProductTopic(product, topic);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${found.topic.name}, ${found.product.name}` : "Not found" };
}

export default async function TopicPage(props: Props) {
  return <TopicScreen {...((await find(props)) ?? notFound())} />;
}
