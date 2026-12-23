// The template contract: what each template folder exports.
import type { StaticImageData } from "next/image";
import type { ComponentType } from "react";
import type { Page, PageSection } from "@/frontend/content/pages";
import type { Site } from "@/frontend/content/types";

/** Every section gets the whole site content and picks its own part */
export type SectionProps = {
  site: Site;
  /** The page it's on */
  page: Page;
  /** The tag for its title: each page has one h1, its first section's */
  heading?: "h1" | "h2";
};

export type Section = ComponentType<SectionProps>;

export type SectionId = "header" | PageSection | "footer";

export type Template = {
  /** The next/font variable classes this template's CSS relies on */
  fontClassName: string;
  /** What a shared link shows (WhatsApp, LinkedIn): share.png in the template's
      folder. "pnpm template-pictures" draws it and both icons. */
  sharePicture: StaticImageData;
  /** The browser tab's icon: the badge from the template's header */
  icon: StaticImageData;
  /** The icon on a phone's home screen, with square corners: the phone rounds them */
  appleIcon: StaticImageData;
  /** The template's own version of a section. Every template draws its own hero;
      any other section it leaves out uses templates/shared/sections. */
  sections: { hero: Section } & Partial<Record<SectionId, Section>>;
};
