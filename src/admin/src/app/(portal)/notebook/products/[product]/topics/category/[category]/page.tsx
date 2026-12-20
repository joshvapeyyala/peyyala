import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductCategory } from "@/backend/features/notebook/products/data";
import { CategoryScreen } from "@/frontend/features/notebook/products/screens/category-screen";

export const instant = false;

type Props = PageProps<"/notebook/products/[product]/topics/category/[category]">;

async function find({ params }: Props) {
  const { product, category } = await params;
  return getProductCategory(product, category);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${found.category.name}, ${found.product.name}` : "Not found" };
}

export default async function CategoryPage(props: Props) {
  return <CategoryScreen {...((await find(props)) ?? notFound())} />;
}
