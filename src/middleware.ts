import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Broken trackers sometimes glue `&ct=...&cd=...` into the pathname
 * (e.g. `/tools/final-cut-pro&ct=ga`). 308 that junk back to the
 * clean slug path so [...missing] stops 404-ing real tool pages.
 *
 * Matcher is intentionally broad: narrow `/tools/:path*` matchers can
 * miss pathnames that contain a literal `&`.
 */
const DIRTY_PREFIXES = [
  "/tools/",
  "/zh/tools/",
  "/alternatives/",
  "/zh/alternatives/",
  "/category/",
  "/categories/",
  "/zh/category/",
  "/compare/",
  "/zh/compare/",
] as const;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const amp = pathname.indexOf("&");
  if (amp === -1) {
    return NextResponse.next();
  }

  const hitsPrefix = DIRTY_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  if (!hitsPrefix) {
    return NextResponse.next();
  }

  const cleanPath = pathname.slice(0, amp);
  // Require at least `/prefix/<slug>` so we never redirect to a bare prefix.
  if (!cleanPath || cleanPath.endsWith("/") || cleanPath === pathname) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = cleanPath;
  // Real ?querystring on the request is preserved via clone(); glued &junk is dropped.
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: [
    /*
     * Match all pathnames except Next internals and common static assets.
     * Broad matcher ensures literal `&` in the path still reaches middleware.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|json|woff2?|ttf|css|js|map)$).*)",
  ],
};
