import { comparePairs, compareSlug } from "@/lib/catalog";

const canonicalCompareSet = new Set(comparePairs.map((pair) => compareSlug(pair.a, pair.b)));
const reversedCompareMap = new Map<string, string>();

for (const pair of comparePairs) {
  const canonical = compareSlug(pair.a, pair.b);
  const reversed = `${pair.b}-vs-${pair.a}`;
  if (reversed !== canonical && !canonicalCompareSet.has(reversed)) {
    reversedCompareMap.set(reversed, canonical);
  }
}

const COMPARE_PATH_RE = /^(\/(?:zh|ja|ko|de|es|fr|pt|it|ar|zh-Hant))?\/compare\/([^/]+)\/?$/;

/** Return canonical `/compare/a-vs-b` 301 destination when a pair is requested in reverse order. */
export function reversedCompareRedirect(pathname: string): string | null {
  const match = COMPARE_PATH_RE.exec(pathname);
  if (!match) return null;
  const prefix = match[1] ?? "";
  const slug = match[2] ?? "";
  const canonical = reversedCompareMap.get(slug);
  return canonical ? `${prefix}/compare/${canonical}` : null;
}
