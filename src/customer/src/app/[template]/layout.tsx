import type { Metadata } from "next";
import { siteUrl } from "@/frontend/content/address";
import { currentTemplate, templateParams } from "@/frontend/templates/current";

// The icons are the template's own, so they change with the template. Each
// page adds its title, description and sharing picture.
export async function generateMetadata(): Promise<Metadata> {
  const { icon, appleIcon } = (await currentTemplate()).template;
  return {
    metadataBase: new URL(siteUrl),
    icons: {
      icon: { url: icon.src, type: "image/png", sizes: `${icon.width}x${icon.height}` },
      apple: { url: appleIcon.src, type: "image/png", sizes: `${appleIcon.width}x${appleIcon.height}` },
    },
  };
}

export const generateStaticParams = templateParams;

// Root layout of the customer portal.
// data-template scopes the template's CSS; its fonts come with it.
// Visitors never see /clay or /clean: proxy.ts rewrites each page's address here.
export default async function CustomerLayout({ children }: LayoutProps<"/[template]">) {
  const { id, template } = await currentTemplate();

  return (
    <html lang="en" data-template={id} className={template.fontClassName}>
      <body>{children}</body>
    </html>
  );
}
