"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { SubmitForm } from "@/components/submit-form";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export type ToolHit = {
  slug: string;
  name: string;
  category: string;
};

type StudioContextValue = {
  openSearch: () => void;
  openApply: () => void;
};

const StudioContext = createContext<StudioContextValue | null>(null);

export function useStudio() {
  const value = useContext(StudioContext);
  if (!value) {
    throw new Error("useStudio must be used inside StudioShell");
  }
  return value;
}

export function StudioShell({
  hits,
  categories,
  locale = "en",
  children,
}: {
  hits: ToolHit[];
  categories: Array<{ slug: string; name: string }>;
  locale?: "en" | "zh";
  children: React.ReactNode;
}) {
  const prefix = locale === "zh" ? "/zh" : "";
  const zh = locale === "zh";
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const names = useMemo(
    () => new Map(categories.map((category) => [category.slug, category.name])),
    [categories]
  );

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function go(slug: string) {
    setSearchOpen(false);
    router.push(`${prefix}/tools/${slug}`);
  }

  return (
    <StudioContext.Provider
      value={{
        openSearch: () => setSearchOpen(true),
        openApply: () => setApplyOpen(true),
      }}
    >
      {children}
      <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
        <CommandInput placeholder={zh ? "搜索 AI Agent 剪辑工具" : "Search AI agent editing tools"} />
        <CommandList>
          <CommandEmpty>
            <div className="flex flex-col gap-2 px-2 py-3 text-left text-base">
              <p>{zh ? "没有匹配的工具。" : "No tools match."}</p>
              <p className="text-muted-foreground">{zh ? "试试这些分类：" : "Try a hub instead:"}</p>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category.slug}
                    type="button"
                    className="min-h-11 rounded-md border border-border px-3 py-1.5 text-base"
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(`${prefix}/category/${category.slug}`);
                    }}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>
          </CommandEmpty>
          {categories.map((category) => {
            const items = hits.filter((hit) => hit.category === category.slug);
            if (items.length === 0) return null;
            return (
              <CommandGroup key={category.slug} heading={category.name}>
                {items.map((hit) => (
                  <CommandItem
                    key={hit.slug}
                    value={`${hit.name} ${hit.slug} ${names.get(hit.category) ?? ""}`}
                    onSelect={() => go(hit.slug)}
                  >
                    <span className="flex w-full items-center justify-between gap-2">
                      <span>{hit.name}</span>
                      <span className="truncate text-sm text-muted-foreground">{category.name}</span>
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            );
          })}
          <CommandGroup heading={zh ? "页面" : "Pages"}>
            <CommandItem onSelect={() => { setSearchOpen(false); router.push("/compare"); }}>
              {zh ? "对比" : "Comparisons"}
            </CommandItem>
            <CommandItem onSelect={() => { setSearchOpen(false); setApplyOpen(true); }}>
              {zh ? "提交收录" : "Submit a listing"}
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
      <Sheet open={applyOpen} onOpenChange={setApplyOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          <SheetHeader>
            <SheetTitle className="font-heading">{zh ? "提交收录" : "Submit a listing"}</SheetTitle>
            <SheetDescription>
              {zh ? "工具收录免费，所有属性按官网证据审核。" : "Vendor listings are free. Attributes are reviewed against official sources."}
            </SheetDescription>
          </SheetHeader>
          <div className="mt-6">
            {applyOpen ? <SubmitForm categories={categories} locale={locale} /> : null}
          </div>
        </SheetContent>
      </Sheet>
    </StudioContext.Provider>
  );
}
