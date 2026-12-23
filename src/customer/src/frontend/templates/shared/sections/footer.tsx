import { appLinks, menuLinks } from "@/frontend/content/pages";
import type { SectionProps } from "../../types";

// Links to every page, so visitors and search engines find them from anywhere
export function Footer({ site }: SectionProps) {
  return (
    <footer>
      <div className="wrap">
        <span>{site.footer.text}</span>
        <nav className="foot-links" aria-label="Footer">
          {[...menuLinks, ...appLinks].map((link) => (
            <a key={link.id} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
