import type { Metadata } from "next";
import { fontClassName } from "@/admin/fonts";
import "@/admin/admin.css";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

// Root layout of the admin portal; the customer portal has its own
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" className={fontClassName}>
      <body>{children}</body>
    </html>
  );
}
