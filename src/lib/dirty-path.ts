/**
 * Broken trackers glue query suffixes onto the path. Next leaves `%26`,
 * `%3D`, `%3F`, `%23`, `%2B`, `%20`, `%2C`, `%3A`, `%40`, and `%25` encoded
 * on `request.nextUrl.pathname` (the raw character may already be visible),
 * and `dynamicParams = false` then 404s the undecoded slug via `[...missing]`.
 *
 * The router decodes that suffix into the slug (`final-cut-pro&ct=ga`,
 * `descript?utm=1`, `descript#frag`, `descript+utm`, `descript@utm`,
 * `descript utm`). With `dynamicParams = false` that slug is not a static
 * param, so `[...missing]` 404s. Decode only those glue bytes before cutting
 * at the earliest `&`, `=`, `?`, `#`, `+`, space, `,`, `:`, `@`, or a literal
 * `%`. A full decodeURIComponent would also rewrite encodings the router
 * already resolves (`%66`) and could turn `%2F` into another segment, so a
 * `%` that still starts a two-hex byte is left alone.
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
  "/ja/tools/",
  "/ja/compare/",
  "/ko/tools/",
  "/ko/compare/",
  "/hi/tools/",
  "/hi/compare/",
  "/zh-Hant/tools/",
  "/zh-Hant/compare/",
  "/es/tools/",
  "/es/compare/",
  "/pt/tools/",
  "/pt/compare/",
  "/de/tools/",
  "/de/compare/",
  "/fr/tools/",
  "/fr/compare/",
  "/it/tools/",
  "/it/compare/",
  "/ar/tools/",
  "/ar/compare/",
] as const

const GLUE_CHARS = ["&", "=", "?", "#", "+", " ", ",", ":", "@"] as const

function isHexDigit(char: string | undefined): boolean {
  return char !== undefined && /[0-9a-f]/i.test(char)
}

/** Index of a `%` that is not the start of a still-encoded byte such as `%2F`. */
function literalPercentIndex(pathname: string): number {
  for (let i = 0; i < pathname.length; i++) {
    if (pathname[i] !== "%") continue
    if (isHexDigit(pathname[i + 1]) && isHexDigit(pathname[i + 2])) continue
    return i
  }
  return -1
}

function glueIndex(pathname: string): number {
  const indexes = [
    ...GLUE_CHARS.map((glue) => pathname.indexOf(glue)),
    literalPercentIndex(pathname),
  ].filter((index) => index !== -1)
  if (indexes.length === 0) return -1
  return Math.min(...indexes)
}

/** Clean pathname to 308 to, or null when the request should continue. */
export function dirtyPathRedirect(pathname: string): string | null {
  const normalized = pathname
    .replace(/%26/gi, "&")
    .replace(/%3d/gi, "=")
    .replace(/%3f/gi, "?")
    .replace(/%23/gi, "#")
    .replace(/%2b/gi, "+")
    .replace(/%20/gi, " ")
    .replace(/%2c/gi, ",")
    .replace(/%3a/gi, ":")
    .replace(/%40/gi, "@")
    .replace(/%25/gi, "%")
  const cut = glueIndex(normalized)
  if (cut === -1) return null
  if (!DIRTY_PREFIXES.some((prefix) => normalized.startsWith(prefix))) return null
  const cleanPath = normalized.slice(0, cut)
  // Require `/prefix/<slug>` so a bare prefix, or glue where the slug should be, stays put.
  if (!cleanPath || cleanPath.endsWith("/") || cleanPath === normalized) return null
  return cleanPath
}
