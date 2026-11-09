"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useSyncExternalStore } from "react";
import { localeSwitchHrefs } from "@/lib/locale-href";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function LangSwitchView({ isZh, enHref, zhHref }: { isZh: boolean; enHref: string; zhHref: string }) {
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

function LangSwitchLive() {
  const pathname = usePathname() || "/";
  const search = useSearchParams().toString();
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");
  const hrefs = localeSwitchHrefs(pathname, search, hash);
  return <LangSwitchView {...hrefs} />;
}

function LangSwitchFallback() {
  const pathname = usePathname() || "/";
  return <LangSwitchView {...localeSwitchHrefs(pathname)} />;
}

/** Real locale routes, both labels visible, current locale marked. Query and hash ride along. */
export function LangSwitch() {
  return (
    <Suspense fallback={<LangSwitchFallback />}>
      <LangSwitchLive />
    </Suspense>
  );
}
