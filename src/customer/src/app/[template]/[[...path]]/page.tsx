// Every page of the site (content/pages.ts), each prerendered once per template
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findPage, homePage, pages } from "@/frontend/content/pages";
import { site } from "@/frontend/content/site";
import { structuredData } from "@/frontend/content/structured-data";
import { currentTemplate } from "@/frontend/templates/current";
import { TemplatePage } from "@/frontend/templates/page";

// The menu and every other link are plain <a>s that load a prerendered page, so
// Next.js needn't check that moving between pages inside the browser is instant
export const instant = false;

type Props = PageProps<"/[template]/[[...path]]">;

async function currentPage({ params }: Props) {
  const { path = [] } = await params;
  return findPage(`/${path.join("/")}`) ?? notFound();
}

export function generateStaticParams() {
  return pages.map((page) => ({ path: page.path.split("/").filter(Boolean) }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await currentPage(props);
  const { src, width, height } = (await currentTemplate()).template.sharePicture;
  const { brand } = site;
  // What a shared link says: shorter on the home page, as its picture says the rest
  const shared = page === homePage ? { title: brand.name, description: "I build web apps, start to finish." } : { title: page.title, description: page.description };
  return {
    title: page.title,
    description: page.description,
    // The one address search engines list, whatever is added after it (?utm_source=…)
    alternates: { canonical: page.path },
    openGraph: { type: "website", siteName: brand.name, ...shared, url: page.path, images: [{ url: src, width, height, alt: `${brand.name}. ${brand.tagline}.` }] },
    twitter: { card: "summary_large_image" },
  };
}

export default async function SitePage(props: Props) {
  const page = await currentPage(props);
  const { template } = await currentTemplate();
  return (
    <>
      {page === homePage && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(template.icon.src)).replace(/</g, "\\u003c") }}
        />
      )}
      <TemplatePage template={template} site={site} page={page} />
    </>
  );
}
