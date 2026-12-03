import type { Metadata } from "next";
import { currentTemplate, templateParams } from "@/customer/templates/current";

export const metadata: Metadata = {
  metadataBase: new URL("https://peyyala.com"),
  title: "Joshva Peyyala",
  description: "I build web apps, start to finish.",
};

export const generateStaticParams = templateParams;

// Root layout of the customer portal; the admin portal has its own.
// data-template scopes the template's CSS; its fonts come with it.
// Visitors never see /clay or /clean: src/proxy.ts rewrites "/" here.
export default async function CustomerLayout({ children }: LayoutProps<"/[template]">) {
  const { id, template } = await currentTemplate();

  return (
    <html lang="en" data-template={id} className={template.fontClassName}>
      <body>{children}</body>
    </html>
  );
}
