import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductQuestions } from "@/backend/features/notebook/products/data";
import { QuestionsScreen } from "@/frontend/features/notebook/products/screens/questions-screen";

export const instant = false;

type Props = PageProps<"/notebook/products/[product]/questions">;

async function find({ params }: Props) {
  const { product } = await params;
  return getProductQuestions(product);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `Questions, ${found.product.name}` : "Not found" };
}

export default async function QuestionsPage(props: Props) {
  return <QuestionsScreen {...((await find(props)) ?? notFound())} />;
}
