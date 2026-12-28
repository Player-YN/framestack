import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import facetValues from "./data/facet-values.json";
import { dirtyPathRedirect } from "./lib/dirty-path";
import { reversedCompareRedirect } from "./lib/compare-redirect";
import { redirectHomeFilters } from "./lib/filter-core";

/**
 * Lightweight static facet allowlist for Edge Middleware so `src/data/tools.json` (507 KB)
 * is NEVER bundled into middleware invocations.
 */
const MIDDLEWARE_FACETS: ReadonlyArray<{ key: string; values: readonly string[] }> = [
  { key: "control", values: facetValues.control },
  { key: "autonomy", values: ["agentic", "copilot", "autopilot", "assist", "programmatic"] },
  {
    key: "ops",
    values: [
      "captions",
      "render",
      "compose",
      "generate",
      "reframe",
      "rough-cut",
      "effects",
      "timeline-edit",
      "generative-edit",
      "silence-removal",
      "clipping",
      "transcription",
    ],
  },
  { key: "export", values: facetValues.export },
  { key: "hosting", values: facetValues.hosting },
  { key: "pricing", values: facetValues.pricing },
  { key: "free", values: ["1"] },
  { key: "oss", values: ["1"] },
];

/**
 * Broken trackers sometimes glue `&`, `=`, `?`, `#`, `+`, space, `,`, `:`,
 * `@`, or `%` junk into the pathname, either raw
 * (`/tools/final-cut-pro&ct=ga`, `/tools/descript?utm=1`, `/tools/descript+utm`,
 * `/tools/descript@utm`) or percent-encoded (`/tools/final-cut-pro%26ct%3Dga`,
 * `/tools/descript%3Futm=1`, `/tools/descript%23frag`, `/tools/descript%2Butm`,
 * `/tools/descript%40utm`, `/tools/descript%20utm`, `/tools/descript%2Cutm`,
 * `/tools/descript%3Autm`, `/tools/descript%25utm`).
 * 308 that junk back to the clean slug so [...missing] stops 404-ing real
 * tool pages.
 *
 * Matcher is intentionally broad: narrow `/tools/:path*` matchers can
 * miss pathnames that contain a literal `&`.
 */
/** Facet/search params the home page used to read. `/` and `/zh` are now static, so send them to the catalog. */
export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (pathname === "/zh-hant" || pathname.startsWith("/zh-hant/")) {
    const url = request.nextUrl.clone();
    url.pathname = `/zh-Hant${pathname.slice("/zh-hant".length)}`;
    return NextResponse.redirect(url, 301);
  }

  const redirectTo = redirectHomeFilters(request.nextUrl, MIDDLEWARE_FACETS);
  if (redirectTo) return NextResponse.redirect(redirectTo, 308);

  const cleanPath = dirtyPathRedirect(request.nextUrl.pathname);
  const candidatePath = cleanPath ?? request.nextUrl.pathname;
  const reversedCompare = reversedCompareRedirect(candidatePath);
  if (reversedCompare) {
    const url = request.nextUrl.clone();
    url.pathname = reversedCompare;
    return NextResponse.redirect(url, 301);
  }
  if (!cleanPath) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = cleanPath;
  // Real ?querystring on the request is preserved via clone(); glued junk is dropped.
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
