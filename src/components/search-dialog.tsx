"use client";

import { ArrowRight, CornerDownLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { rankSearchHits, type SearchHit } from "@/lib/search-rank";

export type { SearchHit };

function hitBadges(hit: SearchHit): Array<{ label: string; tone: string }> {
  const badges: Array<{ label: string; tone: string }> = [];
  if (hit.controlSurface.includes("mcp")) {
    badges.push({ label: "MCP", tone: "border-info-control/40 bg-info-control/12 text-info-control" });
  }
  if (hit.controlSurface.includes("api") && badges.length < 2) {
    badges.push({ label: "API", tone: "border-info-autonomy/40 bg-info-autonomy/12 text-info-autonomy" });
  }
  if (hit.freeTier === true && badges.length < 2) {
    badges.push({ label: "Free", tone: "border-info-price/40 bg-info-price/12 text-info-price" });
  }
  if (hit.openSource && badges.length < 2) {
    badges.push({ label: "OSS", tone: "border-info-verified/40 bg-info-verified/12 text-info-verified" });
  }
  return badges;
}

/** Loaded on the first ⌘K / '/' / search click so cmdk stays out of the shared chunk. */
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
  const [query, setQuery] = useState("");

  const trimmed = query.trim();
  const { items, total } = useMemo(() => rankSearchHits(hits, trimmed, 20), [hits, trimmed]);

  function closeAndPush(href: string) {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setQuery("");
      }}
      shouldFilter={false}
    >
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder={
          zh
            ? `搜索 ${hits.length} 款工具、MCP、API、免费档或能力…`
            : `Search ${hits.length} tools, MCP servers, APIs, free tier, captions…`
        }
      />
      <CommandList>
        {items.length === 0 ? (
          <div className="flex flex-col gap-3 px-4 py-6 text-left text-sm">
            <p className="text-foreground">
              {zh ? `没有找到匹配「${trimmed}」的工具。` : `No tools match “${trimmed}”.`}
            </p>
            <p className="text-muted-foreground">{zh ? "试试按工作流分类浏览：" : "Try browsing a workflow hub:"}</p>
            <div className="flex flex-wrap gap-1.5">
              {categories.slice(0, 8).map((category) => (
                <button
                  key={category.slug}
                  type="button"
                  className="inline-flex min-h-9 items-center rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs font-medium text-foreground/85 transition-colors hover:border-primary/60 hover:text-foreground"
                  onClick={() => closeAndPush(`${prefix}/category/${category.slug}`)}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <CommandGroup
            heading={
              trimmed
                ? zh
                  ? `匹配工具 (${total})`
                  : `Matching tools (${total})`
                : zh
                  ? "证据最充分的工具"
                  : "Most evidence-backed"
            }
          >
            {items.map((hit) => {
              const pills = hitBadges(hit);
              return (
                <CommandItem
                  key={hit.slug}
                  value={hit.slug}
                  onSelect={() => closeAndPush(`${prefix}/tools/${hit.slug}`)}
                  className="group"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-background/80 font-heading text-xs font-semibold text-primary">
                    {hit.name.slice(0, 2)}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium text-foreground">{hit.name}</span>
                    <span className="truncate font-mono text-xs text-muted-foreground/80">{hit.host}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    {pills.map((pill) => (
                      <span
                        key={pill.label}
                        className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none ${pill.tone}`}
                      >
                        {pill.label}
                      </span>
                    ))}
                    <CornerDownLeft
                      className="ml-0.5 size-3.5 text-muted-foreground opacity-0 transition-opacity group-data-[selected='true']:opacity-100"
                      aria-hidden
                    />
                  </span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        )}

        {!trimmed ? (
          <CommandGroup heading={zh ? "快捷入口" : "Quick actions"}>
            <CommandItem value="__all_tools" onSelect={() => closeAndPush(`${prefix}/tools`)}>
              <span className="flex-1 text-sm">{zh ? `浏览全部 ${hits.length} 款工具` : `Browse all ${hits.length} tools`}</span>
              <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden />
            </CommandItem>
            <CommandItem value="__compare" onSelect={() => closeAndPush(`${prefix}/compare`)}>
              <span className="flex-1 text-sm">{zh ? "并排技术对比" : "Side-by-side comparisons"}</span>
              <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden />
            </CommandItem>
            <CommandItem
              value="__submit"
              onSelect={() => {
                setQuery("");
                onApply();
              }}
            >
              <span className="flex-1 text-sm">{zh ? "免费提交工具收录" : "Submit a listing, free"}</span>
              <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden />
            </CommandItem>
          </CommandGroup>
        ) : null}
      </CommandList>

      <div className="flex h-10 items-center justify-between gap-3 border-t border-white/10 bg-white/[0.02] px-4 text-xs text-muted-foreground">
        <span className="hidden items-center gap-3 font-mono sm:flex">
          <span>↑↓ {zh ? "选择" : "navigate"}</span>
          <span>↵ {zh ? "打开" : "open"}</span>
          <span>Esc {zh ? "关闭" : "close"}</span>
        </span>
        <span className="font-mono sm:hidden">
          {trimmed ? (zh ? `${total} 个匹配` : `${total} results`) : `${hits.length} ${zh ? "款工具" : "tools"}`}
        </span>
        <button
          type="button"
          onClick={() =>
            closeAndPush(
              trimmed ? `${prefix}/tools?q=${encodeURIComponent(trimmed)}#directory` : `${prefix}/tools#directory`,
            )
          }
          className="inline-flex items-center gap-1 font-mono text-xs font-medium text-primary underline-offset-4 hover:underline"
        >
          {trimmed
            ? zh
              ? `在目录查看全部 ${total} 个结果 →`
              : `View all ${total} in /tools →`
            : zh
              ? "打开完整筛选目录 →"
              : "Open full directory →"}
        </button>
      </div>
    </CommandDialog>
  );
}
