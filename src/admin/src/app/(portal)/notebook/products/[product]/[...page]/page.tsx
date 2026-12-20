// A product's pages that aren't built yet. One with its own folder wins over
// this one. Delete it with the last one.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct } from "@/backend/features/notebook/products/data";
import { Trail } from "@/frontend/components/frame/trail";
import { findProductPage, productHref } from "@/frontend/features/notebook/products/links";
import { NotBuiltScreen } from "@/frontend/features/notebook/screens/not-built-screen";

export const instant = false;

type Props = PageProps<"/notebook/products/[product]/[...page]">;

async function find({ params }: Props) {
  const { product, page } = await params;
  const found = await getProduct(product);
  const place = findProductPage(page);
  return found && place && { product: found.product, page: place };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  return { title: found ? `${found.page.name}, ${found.product.name}` : "Not found" };
}

export default async function NotBuiltPage(props: Props) {
  const { product, page } = (await find(props)) ?? notFound();
  return (
    <>
      <Trail steps={[{ name: product.name, href: productHref(product.slug) }, { name: page.name }]} />
      <NotBuiltScreen name={page.name} />
    </>
  );
}
