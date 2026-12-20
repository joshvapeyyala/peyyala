import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductService } from "@/backend/features/notebook/products/data";
import { ServiceScreen } from "@/frontend/features/notebook/products/screens/service-screen";

export const instant = false;

type Props = PageProps<"/notebook/products/[product]/stack/[service]">;

async function find({ params }: Props) {
  const { product, service } = await params;
  return getProductService(product, service);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${found.service.name}, ${found.product.name}` : "Not found" };
}

export default async function ServicePage(props: Props) {
  return <ServiceScreen {...((await find(props)) ?? notFound())} />;
}
