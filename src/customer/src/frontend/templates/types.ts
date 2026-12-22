// The template contract: what each template folder exports.
import type { StaticImageData } from "next/image";
import type { ComponentType } from "react";
import type { Site } from "@/frontend/content/types";

/** Every section gets the whole site content and picks its own part */
export type SectionProps = { site: Site };

export type Section = ComponentType<SectionProps>;

/** The page's sections, in page order (header and footer sit outside <main>) */
export const pageSections = ["hero", "how", "work", "about", "services", "contact"] as const;

export type SectionId = "header" | (typeof pageSections)[number] | "footer";

export type Template = {
  /** The next/font variable classes this template's CSS relies on */
  fontClassName: string;
  /** What a shared link shows (WhatsApp, LinkedIn): share.png in the template's
      folder, drawn by "pnpm share-pictures" */
  sharePicture: StaticImageData;
  /** The template's own version of a section. Every template draws its own hero;
      any other section it leaves out uses templates/shared/sections. */
  sections: { hero: Section } & Partial<Record<SectionId, Section>>;
};
