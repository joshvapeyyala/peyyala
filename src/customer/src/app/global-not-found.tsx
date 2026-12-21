import type { Metadata } from "next";
import Link from "next/link";

// Any URL no route matches. The root layout belongs to a template,
// so there's none to wrap a 404: this page is a whole document itself.
export const metadata: Metadata = {
  title: "Page not found · Joshva Peyyala",
};

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif" }}>
        <main style={{ minHeight: "100vh", display: "grid", placeContent: "center", gap: 16, textAlign: "center" }}>
          <h1 style={{ margin: 0 }}>Page not found</h1>
          <Link href="/">Back to home</Link>
        </main>
      </body>
    </html>
  );
}
