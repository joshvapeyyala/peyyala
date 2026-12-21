import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductQuestion } from "@/backend/features/notebook/products/data";
import { QuestionScreen } from "@/frontend/features/notebook/products/screens/question-screen";

export const instant = false;

type Props = PageProps<"/notebook/products/[product]/questions/[topic]/[question]">;

async function find({ params }: Props) {
  const { product, topic, question } = await params;
  return getProductQuestion(product, topic, question);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${found.question.name}, ${found.product.name}` : "Not found" };
}

export default async function QuestionPage(props: Props) {
  return <QuestionScreen {...((await find(props)) ?? notFound())} />;
}
