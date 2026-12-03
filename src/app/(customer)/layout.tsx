import type { Metadata } from "next";
import { registry } from "@/customer/templates/registry";
import { getActiveTemplate } from "@/shared/server/settings";

export const metadata: Metadata = {
  metadataBase: new URL("https://peyyala.com"),
  title: "Joshva Peyyala",
  description: "I build web apps, start to finish.",
};

// Root layout of the customer portal; the admin portal has its own.
// data-template scopes the active template's CSS; its fonts come with it.
export default async function CustomerLayout({ children }: LayoutProps<"/">) {
  const id = await getActiveTemplate();

  return (
    <html lang="en" data-template={id} className={registry[id].fontClassName}>
      <body>{children}</body>
    </html>
  );
}
