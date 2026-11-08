"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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

/** Equivalent URL in the other language. Untranslated paths fall back to that language's home. */
function pairFor(pathname: string) {
  const isZh = pathname === "/zh" || pathname.startsWith("/zh/");
  const bare = isZh ? pathname.replace(/^\/zh/, "") || "/" : pathname;
  const hasZh = bare === "/" || zhStaticPaths.has(bare) || /^\/(category|tools)\/[^/]+$/.test(bare);
  return {
    isZh,
    enHref: bare,
    zhHref: hasZh ? (bare === "/" ? "/zh" : `/zh${bare}`) : "/zh",
  };
}

/** Real locale routes, both labels visible, current locale marked. */
export function LangSwitch() {
  const { isZh, enHref, zhHref } = pairFor(usePathname() || "/");
  return (
    <nav className="lang-switch" aria-label={isZh ? "语言" : "Language"}>
      {isZh ? (
        <Link href={enHref} hrefLang="en" lang="en" className="lang-switch-option">
          EN
        </Link>
      ) : (
        <span lang="en" className="lang-switch-current" aria-current="page">
          EN
        </span>
      )}
      {isZh ? (
        <span lang="zh-CN" className="lang-switch-current" aria-current="page">
          中文
        </span>
      ) : (
        <Link href={zhHref} hrefLang="zh-CN" lang="zh-CN" className="lang-switch-option">
          中文
        </Link>
      )}
    </nav>
  );
}
