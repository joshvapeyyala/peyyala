// Every product: what it is, and where it stands
import Link from "next/link";
import { ActionLine } from "../../../../components/ui/action-line";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { Empty } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { AddProduct } from "../components/product-forms";
import { productHref } from "../links";
import { STATUS, type Product, type Status } from "../product";
import styles from "./products-screen.module.css";

export function ProductsScreen({ products }: { products: Product[] }) {
  const counts = [
    { name: "Products", count: products.length },
    ...(Object.keys(STATUS) as Status[]).map((status) => ({ name: STATUS[status].name, count: products.filter((product) => product.status === status).length })),
  ];
  return (
    <>
      <PageTitle title="Products">
        A guide to everything you&apos;ve built, so you can answer anyone who asks about it.
      </PageTitle>
      {products.length > 0 && <Counts counts={counts} />}
      <ActionLine actions={<AddProduct />}>{plural(products.length, "product")}</ActionLine>
      {products.length ? (
          <ul className={styles.cards}>
            {products.map(({ id, slug, name, emoji, status, oneLine, category, address, checks }) => (
              <li key={id} data-item={id}>
                <span className={styles.emoji} aria-hidden="true">
                  {emoji}
                </span>
                <div className={styles.name}>
                  <h2>
                    <Link href={productHref(slug)}>{name}</Link>
                  </h2>
                  {category && <small>{category}</small>}
                </div>
                <Pill tone={STATUS[status].tone}>{STATUS[status].name}</Pill>
                {oneLine && <p>{oneLine}</p>}
                <footer>
                  <span>{address ?? "No address yet"}</span>
                  {checks.length > 0 && <b>{plural(checks.length, "fact")} to check</b>}
                </footer>
              </li>
            ))}
          </ul>
      ) : (
        <Empty>No products yet. Add the first one.</Empty>
      )}
    </>
  );
}
