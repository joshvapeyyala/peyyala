// A product has its own side list, with its own pages and their groups
import { notFound } from "next/navigation";
import { getProduct } from "@/backend/features/notebook/products/data";
import { WithSideList } from "@/frontend/components/frame/side-list";
import { productGroups, productSection, PRODUCTS_PAGE } from "@/frontend/features/notebook/products/links";

export const instant = false;

export default async function ProductLayout({ params, children }: LayoutProps<"/notebook/products/[product]">) {
  const { product, ...groups } = (await getProduct((await params).product)) ?? notFound();
  return (
    <WithSideList base={PRODUCTS_PAGE} sections={[productSection(product)]} groups={productGroups(product.slug, groups)} kind={{ name: "Product", all: "All products" }}>
      {children}
    </WithSideList>
  );
}
