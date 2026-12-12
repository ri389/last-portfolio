import { NextResponse, type NextRequest } from "next/server";
import { projectSlugs } from "@/content/projects";

/**
 * Unknown case-study slugs get a real 404 status. With Cache Components, a `notFound()`
 * in the page runs after the shell has streamed with a 200 (a "soft 404"), so the check
 * has to happen before rendering starts. See docs/decisions.md (D15).
 */
export function proxy(request: NextRequest) {
  const slug = decodeURIComponent(request.nextUrl.pathname.split("/")[2] ?? "");
  if (projectSlugs.includes(slug)) return NextResponse.next();
  // No route matches this path, so Next.js renders the not-found page with a 404.
  return NextResponse.rewrite(new URL("/__introuvable", request.url));
}

export const config = {
  matcher: "/projets/:slug",
};
