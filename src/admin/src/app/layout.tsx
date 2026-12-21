import type { Metadata } from "next";
import { THEME_SCRIPT } from "@/frontend/components/ui/theme-script";
import { fontClassName } from "@/frontend/styles/fonts";
import "@/frontend/styles/tokens.css";
import "@/frontend/styles/base.css";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script sets class "dark" before React starts
    <html lang="en" className={fontClassName} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
