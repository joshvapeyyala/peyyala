import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Page not found | Peyyala" };

// Always "not found", so there is no page for Next.js to check for instant navigation
export const instant = false;

// proxy.ts sends every address that isn't a page here. It's prerendered, so its
// 404 status and ../not-found.tsx are ready before the reply starts; calling
// notFound() while answering is too late to change the status from 200.
export default function MissingPage() {
  notFound();
}
