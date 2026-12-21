// An address with no page, inside the frame or outside it
import Link from "next/link";
import { Message } from "./message";

export function NothingHere() {
  return (
    <Message title="There's nothing here" action={<Link href="/">Go to the first page</Link>}>
      The address may be wrong, or the page may have moved.
    </Message>
  );
}
