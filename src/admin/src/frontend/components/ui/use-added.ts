"use client";

// After adding something: go to it, and say so, with Undo
import { usePathname, useRouter } from "next/navigation";
import type { ApiResult } from "@peyyala/api/response";
import { useNotice } from "./notice";

export function useAdded() {
  const { say } = useNotice();
  const router = useRouter();
  const here = usePathname();

  /** href: where it is, if it has its own page. remove: deletes it again. */
  return function added(text: string, href: string | undefined, remove: () => Promise<ApiResult>) {
    if (href) router.push(href);
    say({
      text,
      undo: async () => {
        if (href) router.push(here);
        const undone = await remove();
        say({ text: undone.hasError ? undone.error.message : "Undone", bad: undone.hasError });
      },
    });
  };
}

/** Says it was added, for forms made outside a component */
export type Added = ReturnType<typeof useAdded>;
