"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Links to the equivalent URL in the other language (home, hubs, tool pages have both). */
export function LangSwitch() {
  const pathname = usePathname() || "/";
  const isZh = pathname === "/zh" || pathname.startsWith("/zh/");
  const bare = isZh ? pathname.replace(/^\/zh/, "") || "/" : pathname;
  const hasZh = bare === "/" || bare === "/pricing" || bare === "/pricing/success" || /^\/(category|tools)\/[^/]+$/.test(bare);
  const target = isZh ? bare : hasZh ? (bare === "/" ? "/zh" : `/zh${bare}`) : "/zh";
  return (
    <Link
      href={target}
      hrefLang={isZh ? "en" : "zh-CN"}
      className="rounded-md border border-border px-2 py-1 font-mono text-xs text-muted-foreground hover:border-secondary hover:text-foreground"
    >
      {isZh ? "EN" : "中文"}
    </Link>
  );
}
