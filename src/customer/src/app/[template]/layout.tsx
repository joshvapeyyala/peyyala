import type { Metadata } from "next";
import { siteUrl } from "@/frontend/content/address";
import { currentTemplate, templateParams } from "@/frontend/templates/current";

// What the browser tab and search results say
const title = "Joshva Peyyala · Full-stack web developer";
const description = "Full-stack developer who designs, builds and puts web apps online, ready for people to use. Available for projects and roles.";
// What a shared link says: shorter, as its picture says the rest
const shared = { title: "Joshva Peyyala", description: "I build web apps, start to finish." };

// The icons and the picture a shared link shows are the template's own, so they change with the template
export async function generateMetadata(): Promise<Metadata> {
  const { sharePicture, icon, appleIcon } = (await currentTemplate()).template;
  const { src, width, height } = sharePicture;
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    // The one address search engines list, whatever is added after it (?utm_source=…)
    alternates: { canonical: "/" },
    icons: {
      icon: { url: icon.src, type: "image/png", sizes: `${icon.width}x${icon.height}` },
      apple: { url: appleIcon.src, type: "image/png", sizes: `${appleIcon.width}x${appleIcon.height}` },
    },
    openGraph: { type: "website", siteName: shared.title, ...shared, url: "/", images: [{ url: src, width, height, alt: `${shared.title}. ${shared.description}` }] },
    twitter: { card: "summary_large_image" },
  };
}

export const generateStaticParams = templateParams;

// Root layout of the customer portal.
// data-template scopes the template's CSS; its fonts come with it.
// Visitors never see /clay or /clean: proxy.ts rewrites "/" here.
export default async function CustomerLayout({ children }: LayoutProps<"/[template]">) {
  const { id, template } = await currentTemplate();

  return (
    <html lang="en" data-template={id} className={template.fontClassName}>
      <body>{children}</body>
    </html>
  );
}
