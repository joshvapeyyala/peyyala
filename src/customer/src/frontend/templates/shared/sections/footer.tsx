import type { SectionProps } from "../../types";
import { TextLink } from "../parts/text-link";

export function Footer({ site }: SectionProps) {
  const { footer } = site;
  return (
    <footer>
      <div className="wrap">
        <span>{footer.text}</span>
        <nav className="foot-links" aria-label="Footer">
          <TextLink link={footer.backToTop} />
        </nav>
      </div>
    </footer>
  );
}
