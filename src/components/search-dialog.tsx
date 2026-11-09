"use client";

import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

export type SearchHit = { slug: string; name: string; category: string };

/** Loaded on the first ⌘K / search click so cmdk stays out of the shared chunk. */
export function SearchDialog({
  open,
  onOpenChange,
  hits,
  categories,
  locale,
  onApply,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hits: SearchHit[];
  categories: Array<{ slug: string; name: string }>;
  locale: "en" | "zh";
  onApply: () => void;
}) {
  const prefix = locale === "zh" ? "/zh" : "";
  const zh = locale === "zh";
  const router = useRouter();
  const names = new Map(categories.map((category) => [category.slug, category.name]));

  function go(slug: string) {
    onOpenChange(false);
    router.push(`${prefix}/tools/${slug}`);
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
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
                    onOpenChange(false);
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
          <CommandItem onSelect={() => { onOpenChange(false); router.push(`${prefix}/compare`); }}>
            {zh ? "对比" : "Comparisons"}
          </CommandItem>
          <CommandItem onSelect={onApply}>
            {zh ? "提交收录" : "Submit a listing"}
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
