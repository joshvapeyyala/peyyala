import type { SectionProps } from "../../types";
import { Emoji } from "../parts/emoji";

export function Header({ site }: SectionProps) {
  const { header, person } = site;
  return (
    <header className="top">
      <div className="wrap">
        <div className="bar">
          <a href="#top" className="logo">
            <i>{person.initials}</i>
            {person.firstName}
          </a>
          <nav aria-label="Main">
            {header.nav.map((link) => (
              <a key={link.id} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
          <a href={header.cta.href} className="btn primary">
            {header.cta.text} <Emoji emoji={header.cta.emoji} />
          </a>
        </div>
      </div>
    </header>
  );
}
