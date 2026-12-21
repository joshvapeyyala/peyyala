import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryPractice } from "@/backend/features/notebook/learn/practice";
import { CategoryPracticeScreen } from "@/frontend/features/notebook/learn/screens/practice-screen";

export const instant = false;

type Props = PageProps<"/notebook/learn/practice/category/[category]">;

const find = async ({ params }: Props) => getCategoryPractice((await params).category);

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `Practise ${found.category.name}` : "Not found" };
}

export default async function CategoryPracticePage(props: Props) {
  return <CategoryPracticeScreen {...((await find(props)) ?? notFound())} />;
}
