import type { Link } from "@/frontend/content/types";

// A plain <a>, opening in a new tab when the link leaves the site
export function TextLink({ link, className }: { link: Link; className?: string }) {
  return (
    <a
      className={className}
      href={link.href}
      {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {link.label}
    </a>
  );
}
