// Picks which template the site's pages show. Every page is prerendered once
// per template at /<id>/<page> (app/[template]); this rewrites the page's own
// address to the live template's copy, so the address bar keeps saying "/work".
// An address that isn't a page gets the live template's "Page not found".
// - On the laptop (next dev), "/work?template=clean" previews another template.
//   Nothing is saved. A production build ignores it.
// - Typing /clay or /clean/work directly goes back to "/" or "/work", except
//   with "?preview": the admin shows templates that aren't live there. It's the
//   same public content in another look, kept out of search results.
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/backend/env";
import { getActiveTemplate } from "@/backend/settings";
import { findPage } from "@/frontend/content/pages";
import { PREVIEW_PARAM, isTemplateId } from "@peyyala/lists/templates";

export async function proxy(request: NextRequest) {
  const url = request.nextUrl;

  const [first, ...rest] = url.pathname.split("/").filter(Boolean);
  if (isTemplateId(first)) {
    const path = `/${rest.join("/")}`;
    if (url.searchParams.has(PREVIEW_PARAM) && findPage(path)) {
      return NextResponse.next({ headers: { "X-Robots-Tag": "noindex, nofollow" } });
    }
    return NextResponse.redirect(new URL(path, url));
  }
  const page = findPage(url.pathname);
  // Files: /robots.txt, /work/caredeck.png
  if (!page && url.pathname.includes(".")) return NextResponse.next();

  const preview = url.searchParams.get("template");
  const id = env.isDev && isTemplateId(preview) ? preview : await getActiveTemplate();
  if (!page) return NextResponse.rewrite(new URL(`/${id}/missing`, url));
  const path = page.path === "/" ? "" : page.path;
  return NextResponse.rewrite(new URL(`/${id}${path}${url.search}`, url));
}

export const config = {
  // Every address except Next's own files and the APIs
  matcher: ["/((?!_next/|api/).*)"],
};
