"use client";

// The left of the top bar: back to all apps, then where you are
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { features, type Feature } from "../../feature-list";
import { Icon } from "../ui/icon";
import styles from "./crumbs.module.css";
import { findPlace, sectionHref } from "./nav";
import { useTrail, type Step } from "./trail";

function toPage(feature: Feature, pathname: string) {
  const base = `/${feature.id}`;
  const crumbs: Step[] = [{ name: feature.name, href: base }];
  if (!feature.sections) return crumbs;
  crumbs.push({ name: "Sections", href: base });
  const { section, page } = findPlace(base, feature.sections, pathname);
  if (section) crumbs.push({ name: section.name, href: sectionHref(base, section) });
  // A section with one page is that page
  if (section && page && section.pages.length > 1) crumbs.push({ name: page.name, href: sectionHref(base, section, page) });
  return crumbs;
}

export function Crumbs() {
  const pathname = usePathname();
  const feature = features.find(({ id }) => id === pathname.split("/")[1]);
  const deeper = useTrail();
  const crumbs: Step[] = feature ? [...toPage(feature, pathname), ...deeper] : [{ name: "Admin", href: "/" }];
  const last = crumbs.length - 1;

  return (
    <div className={styles.root}>
      {feature && (
        <Link href="/" className={styles.apps} aria-label="All apps">
          <Icon name="apps" size={18} />
          <span>Apps</span>
        </Link>
      )}
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        {crumbs.map(({ name, href }, i) => (
          <Fragment key={i}>
            {i > 0 && <i aria-hidden="true">›</i>}
            {!href || (i === last && i > 0) ? (
              <span aria-current="page">{name}</span>
            ) : (
              <Link href={href} aria-current={i === last ? "page" : undefined}>
                {name}
              </Link>
            )}
          </Fragment>
        ))}
      </nav>
    </div>
  );
}
