/**
 * Broken trackers glue query suffixes onto the path. Next leaves `%26`,
 * `%3D`, and `%3F` encoded on `request.nextUrl.pathname` (a raw `&` or `?`
 * is already visible), and `dynamicParams = false` then 404s the undecoded
 * slug via `[...missing]`.
 *
 * The router decodes that suffix into the slug (`final-cut-pro&ct=ga`,
 * `descript?utm=1`). With `dynamicParams = false` that slug is not a static
 * param, so `[...missing]` 404s. Decode only those query-glue bytes before
 * cutting at the earliest `&`, `=`, or `?`. A full decodeURIComponent would
 * also rewrite encodings the router already resolves (`%66`) and could turn
 * `%2F` into another segment.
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
  const indexes = ["&", "=", "?"]
    .map((glue) => pathname.indexOf(glue))
    .filter((index) => index !== -1)
  if (indexes.length === 0) return -1
  return Math.min(...indexes)
}

/** Clean pathname to 308 to, or null when the request should continue. */
export function dirtyPathRedirect(pathname: string): string | null {
  const normalized = pathname
    .replace(/%26/gi, "&")
    .replace(/%3d/gi, "=")
    .replace(/%3f/gi, "?")
  const cut = glueIndex(normalized)
  if (cut === -1) return null
  if (!DIRTY_PREFIXES.some((prefix) => normalized.startsWith(prefix))) return null
  const cleanPath = normalized.slice(0, cut)
  // Require `/prefix/<slug>` so a bare prefix, or glue where the slug should be, stays put.
  if (!cleanPath || cleanPath.endsWith("/") || cleanPath === normalized) return null
  return cleanPath
}
