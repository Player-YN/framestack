/**
 * Broken trackers glue query suffixes onto the path. Next leaves `%26` and
 * `%3D` encoded on `request.nextUrl.pathname` (a raw `&` is already visible),
 * and `dynamicParams = false` then 404s the undecoded slug via `[...missing]`.
 *
 * The router decodes that suffix into the slug (`final-cut-pro&ct=ga`).
 * With `dynamicParams = false` that slug is not a static param, so
 * `[...missing]` 404s. Decode only the query-glue bytes before cutting.
 * A full decodeURIComponent would also rewrite encodings the router already
 * resolves (`%66`) and could turn `%2F` into another segment.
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
] as const

function glueIndex(pathname: string): number {
  const amp = pathname.indexOf("&")
  const eq = pathname.indexOf("=")
  if (amp === -1) return eq
  if (eq === -1) return amp
  return Math.min(amp, eq)
}

/** Clean pathname to 308 to, or null when the request should continue. */
export function dirtyPathRedirect(pathname: string): string | null {
  const normalized = pathname.replace(/%26/gi, "&").replace(/%3d/gi, "=")
  const cut = glueIndex(normalized)
  if (cut === -1) return null
  if (!DIRTY_PREFIXES.some((prefix) => normalized.startsWith(prefix))) return null
  const cleanPath = normalized.slice(0, cut)
  // Require `/prefix/<slug>` so a bare prefix, or glue where the slug should be, stays put.
  if (!cleanPath || cleanPath.endsWith("/") || cleanPath === normalized) return null
  return cleanPath
}
