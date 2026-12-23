import { homePage, menuLinks } from "@/frontend/content/pages";
import type { SectionProps } from "../../types";
import { Emoji } from "../parts/emoji";

export function Header({ site, page }: SectionProps) {
  const { brand, header } = site;
  // An app's page belongs to Work
  const current = page.app ? "work" : page.id;
  const links = menuLinks.map((link) => (
    <a key={link.id} href={link.href} aria-current={link.id === current ? "page" : undefined}>
      {link.label}
    </a>
  ));
  return (
    <header className="top">
      <div className="wrap">
        <div className="bar">
          <a href={homePage.path} className="logo">
            <i>{brand.initials}</i>
            {brand.name}
          </a>
          <nav aria-label="Main">{links}</nav>
          <a href={header.cta.href} className="btn primary">
            {header.cta.text} <Emoji emoji={header.cta.emoji} />
          </a>
          {/* Phones: the same links behind a button. <details> opens without any script. */}
          <details className="menu">
            <summary aria-label={header.menuLabel}>
              <i aria-hidden="true" />
            </summary>
            <nav aria-label={header.menuLabel}>{links}</nav>
          </details>
        </div>
      </div>
    </header>
  );
}
