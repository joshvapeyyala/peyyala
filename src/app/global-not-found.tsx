import type { Metadata } from "next";
import Link from "next/link";

// Any URL no route matches. With two root layouts (customer and admin) there's
// no single layout to wrap a 404, so this page is a whole document itself.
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
