import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategory } from "@/backend/features/notebook/learn/data";
import { CategoryScreen } from "@/frontend/features/notebook/learn/screens/category-screen";

export const instant = false;

type Props = PageProps<"/notebook/learn/topics/category/[category]">;

const find = async ({ params }: Props) => getCategory((await params).category);

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.category.name ?? "Not found" };
}

export default async function CategoryPage(props: Props) {
  return <CategoryScreen {...((await find(props)) ?? notFound())} />;
}
