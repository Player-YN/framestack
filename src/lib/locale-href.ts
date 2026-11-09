const zhStaticPaths = new Set([
  "/about",
  "/alternatives",
  "/badge",
  "/compare",
  "/contact",
  "/newsletter",
  "/pricing",
  "/pricing/success",
  "/privacy",
  "/sponsor",
  "/submit",
  "/terms",
  "/tools",
]);

function normalizeSearch(search: string): string {
  if (!search || search === "?") return "";
  return search.startsWith("?") ? search : `?${search}`;
}

function normalizeHash(hash: string): string {
  if (!hash || hash === "#") return "";
  return hash.startsWith("#") ? hash : `#${hash}`;
}

/** Pair a pathname with the same query string and hash in the other locale. */
export function localeSwitchHrefs(pathname: string, search = "", hash = "") {
  const isZh = pathname === "/zh" || pathname.startsWith("/zh/");
  const bare = isZh ? pathname.replace(/^\/zh/, "") || "/" : pathname;
  const hasZh = bare === "/" || zhStaticPaths.has(bare) || /^\/(category|tools)\/[^/]+$/.test(bare);
  const enPath = bare;
  const zhPath = hasZh ? (bare === "/" ? "/zh" : `/zh${bare}`) : "/zh";
  const suffix = `${normalizeSearch(search)}${normalizeHash(hash)}`;
  return {
    isZh,
    enHref: `${enPath}${suffix}`,
    zhHref: `${zhPath}${suffix}`,
  };
}
