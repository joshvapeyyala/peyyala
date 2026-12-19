import type { Metadata } from "next";
import Link from "next/link";
import { Message } from "@/frontend/components/ui/message";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main>
      <Message title="There's nothing here" action={<Link href="/">Go to the first page</Link>}>
        The address may be wrong, or the page may have moved.
      </Message>
    </main>
  );
}
