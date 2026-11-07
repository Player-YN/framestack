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
      <div className="mx-auto flex min-h-14 min-w-0 max-w-content flex-wrap items-center gap-2 px-4 py-2">
        <Link href={home} className="flex items-center gap-2">
          <svg viewBox="0 0 28 20" className="h-5 w-7 text-primary" aria-hidden>
            <rect x="1.25" y="1.25" width="25.5" height="17.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="6" cy="5.5" r="1.15" fill="currentColor" />
            <circle cx="6" cy="14.5" r="1.15" fill="currentColor" />
            <circle cx="22" cy="5.5" r="1.15" fill="currentColor" />
            <circle cx="22" cy="14.5" r="1.15" fill="currentColor" />
          </svg>
          <span className="font-heading text-lg font-semibold leading-none tracking-tight">FrameStack</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Button key={link.href} variant="ghost" size="sm" asChild>
              <Link href={link.href}>{link.label}</Link>
            </Button>
          ))}
        </nav>
        <button
          type="button"
          onClick={openSearch}
          className="ml-auto hidden h-9 min-w-0 max-w-xs flex-1 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm text-muted-foreground transition-colors duration-150 hover:border-primary hover:text-foreground lg:flex"
        >
          <Search />
          <span>{zh ? "搜索工具" : "Search tools"}</span>
          <kbd className="ml-auto font-mono text-[10px] text-primary">⌘K</kbd>
        </button>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <LangSwitch />
          <Button variant="outline" size="icon" className="md:hidden" onClick={openSearch} aria-label="Search">
            <Search />
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle className="font-heading">FrameStack</SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-1">
                {links.map((link) => (
                  <SheetClose key={link.href} asChild>
                    <Button variant="ghost" className="justify-start" asChild>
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
