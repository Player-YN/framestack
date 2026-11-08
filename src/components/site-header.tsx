"use client";

import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { LangSwitch } from "@/components/lang-switch";
import { useStudio } from "@/components/studio-shell";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function SiteHeader({ locale = "en" }: { locale?: "en" | "zh" }) {
  const { openSearch } = useStudio();
  const zh = locale === "zh";
  const home = zh ? "/zh" : "/";
  const links = [
    { href: zh ? "/zh/tools" : "/tools", label: zh ? "工具" : "Tools" },
    { href: `${home === "/" ? "" : home}/#hubs`, label: zh ? "分类" : "Hubs" },
    { href: zh ? "/zh/pricing" : "/pricing", label: zh ? "Agent 方案" : "Agent pricing" },
    { href: zh ? "/zh/sponsor" : "/sponsor", label: zh ? "赞助" : "Sponsor" },
    { href: zh ? "/zh/compare" : "/compare", label: zh ? "对比" : "Compare" },
    { href: zh ? "/zh/submit" : "/submit", label: zh ? "提交收录" : "Submit a listing" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95">
      <div aria-hidden className="leader-bar" />
      <div className="mx-auto flex min-h-16 min-w-0 max-w-content flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5">
        <Link href={home} className="flex shrink-0 items-center gap-2.5">
          <svg viewBox="0 0 28 20" className="h-7 w-10 text-primary" aria-hidden>
            <rect x="1.25" y="1.25" width="25.5" height="17.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="6" cy="5.5" r="1.15" fill="currentColor" />
            <circle cx="6" cy="14.5" r="1.15" fill="currentColor" />
            <circle cx="22" cy="5.5" r="1.15" fill="currentColor" />
            <circle cx="22" cy="14.5" r="1.15" fill="currentColor" />
          </svg>
          <span className="flex flex-col gap-1">
            <span className="whitespace-nowrap font-heading text-xl font-semibold leading-none tracking-tight">FrameStack</span>
            <span className="whitespace-nowrap text-base font-medium leading-none text-foreground/85">{zh ? "剪辑工具目录" : "Tool directory"}</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-0.5 md:flex">
          {links.map((link) => (
            <Button key={link.href} variant="ghost" className="h-11 px-2.5 text-base" asChild>
              <Link href={link.href}>{link.label}</Link>
            </Button>
          ))}
        </nav>
        <LangSwitch />
        <button
          type="button"
          onClick={openSearch}
          className="ml-auto hidden h-11 min-w-[14rem] max-w-sm flex-1 items-center gap-2 rounded-md border border-border bg-card px-3.5 text-base text-foreground/90 transition-colors duration-150 hover:border-primary lg:flex"
        >
          <Search className="size-5 shrink-0 text-primary" />
          <span>{zh ? "搜索工具" : "Search tools"}</span>
          <kbd className="ml-auto rounded-sm border border-border px-1.5 py-0.5 font-mono text-sm text-primary">⌘K</kbd>
        </button>
        <div className="ml-auto flex shrink-0 items-center gap-2 lg:hidden">
          <Button variant="outline" size="icon" className="h-11 w-11 md:hidden" onClick={openSearch} aria-label={zh ? "搜索工具" : "Search tools"}>
            <Search />
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="h-11 w-11 md:hidden" aria-label={zh ? "打开菜单" : "Open menu"}>
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle className="font-heading text-2xl">FrameStack</SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-1">
                {links.map((link) => (
                  <SheetClose key={link.href} asChild>
                    <Button variant="ghost" className="h-11 justify-start text-base" asChild>
                      <Link href={link.href}>{link.label}</Link>
                    </Button>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
