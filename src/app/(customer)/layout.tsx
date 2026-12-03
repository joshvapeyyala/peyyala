import type { Metadata } from "next";
import { getActiveTemplate } from "@/shared/server/settings";

export const metadata: Metadata = {
  metadataBase: new URL("https://peyyala.com"),
  title: "Joshva Peyyala",
  description: "I build web apps, start to finish.",
};

// Root layout of the customer portal; the admin portal has its own
export default async function CustomerLayout({ children }: LayoutProps<"/">) {
  const template = await getActiveTemplate();

  return (
    <html lang="en" data-template={template}>
      <body>{children}</body>
    </html>
  );
}
