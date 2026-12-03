// Picks which template "/" shows. Every template is prerendered at
// /<id> (app/(customer)/[template]); this rewrites "/" to the live one, so
// the address bar keeps saying "/".
// - On the laptop (next dev), "/?template=clean" previews another template.
//   Nothing is saved. A production build ignores it.
// - Typing /clay or /clean directly goes back to "/", except "/clay?preview":
//   the admin shows templates that aren't live there. It's the same public
//   content in another look, kept out of search results.
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/shared/env";
import { getActiveTemplate } from "@/shared/server/settings";
import { PREVIEW_PARAM, isTemplateId } from "@/shared/templates";

export async function proxy(request: NextRequest) {
  const url = request.nextUrl;

  if (url.pathname !== "/") {
    // Only "/<template id>" is ours; let /admin, /favicon.ico etc. through
    if (!isTemplateId(url.pathname.slice(1))) return NextResponse.next();
    if (url.searchParams.has(PREVIEW_PARAM)) {
      return NextResponse.next({ headers: { "X-Robots-Tag": "noindex, nofollow" } });
    }
    return NextResponse.redirect(new URL("/", url));
  }

  const preview = url.searchParams.get("template");
  const id = env.isDev && isTemplateId(preview) ? preview : await getActiveTemplate();
  return NextResponse.rewrite(new URL(`/${id}${url.search}`, url));
}

export const config = {
  // "/" and single-segment paths; the code above picks out the template ids
  matcher: ["/", "/:segment"],
};
