import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct, getProductOverview } from "@/backend/features/notebook/products/data";
import { OverviewScreen } from "@/frontend/features/notebook/products/screens/overview-screen";

export const instant = false;

type Props = PageProps<"/notebook/products/[product]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getProduct((await params).product))?.product.name ?? "Not found" };
}

export default async function ProductPage({ params }: Props) {
  return <OverviewScreen {...((await getProductOverview((await params).product)) ?? notFound())} />;
}
