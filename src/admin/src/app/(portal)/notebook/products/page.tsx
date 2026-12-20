import type { Metadata } from "next";
import { getProducts } from "@/backend/features/notebook/products/data";
import { ProductsScreen } from "@/frontend/features/notebook/products/screens/products-screen";

export const metadata: Metadata = { title: "Products" };
export const instant = false;

export default async function ProductsPage() {
  return <ProductsScreen products={await getProducts()} />;
}
