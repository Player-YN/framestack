import Link from "next/link";
import { AttrBadge, NotVerified } from "@/components/attr-badge";
import SpotlightCard from "@/components/SpotlightCard";
import { ToolThumb } from "@/components/tool-thumb";
import { hasEvidence, hostOf, summaryFor } from "@/lib/catalog";
import type { Locale, Tool } from "@/lib/types";

export function ToolCard({ tool, locale = "en", spotlight = false }: { tool: Tool; locale?: Locale; spotlight?: boolean }) {
  const zh = locale === "zh";
  const href = `${zh ? "/zh" : ""}/tools/${tool.slug}`;
  const exportsShown = tool.exports.filter((v) => v !== "mp4").slice(0, 4);
  const frame = "bay-card flex h-full min-w-0 flex-col overflow-hidden rounded-md border border-border bg-card";
  const link = (
      <Link href={href} className="group flex h-full flex-col focus-visible:outline-none" aria-label={tool.name}>
        <ToolThumb tool={tool} />
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex flex-col gap-1">
            <h3 className="font-heading text-lg font-semibold leading-tight group-hover:text-primary">{tool.name}</h3>
            <p className="font-mono text-sm text-muted-foreground">{hostOf(tool.url)}</p>
          </div>
          <p className="line-clamp-3 break-words text-base leading-snug text-foreground/90 [overflow-wrap:anywhere]">{summaryFor(tool, locale)}</p>
          <div className="mt-auto flex flex-col gap-1.5">
            <div className="flex flex-wrap gap-1">
              {tool.controlSurface.length ? (
                tool.controlSurface.slice(0, 4).map((v) => (
                  <AttrBadge key={v} value={v} locale={locale} kind="control" evidence={hasEvidence(tool, "controlSurface", v)} />
                ))
              ) : (
                <NotVerified locale={locale} />
              )}
              {tool.autonomy ? <AttrBadge value={tool.autonomy} locale={locale} kind="autonomy" evidence={hasEvidence(tool, "autonomy")} /> : null}
            </div>
            {exportsShown.length ? (
              <div className="flex flex-wrap gap-1">
                {exportsShown.map((v) => (
                  <AttrBadge key={v} value={v} locale={locale} kind="export" evidence={hasEvidence(tool, "exports", v)} />
                ))}
              </div>
            ) : null}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-2.5 font-mono text-base">
          {tool.freeTier === true ? (
            <span className="text-info-price">
              <span className="text-info-verified">✓</span> {zh ? "有免费档" : "Free tier"}
            </span>
          ) : (
            <span className="text-muted-foreground">{zh ? "免费档未核验" : "Free tier not verified"}</span>
          )}
          {tool.openSource ? <span className="text-info-verified">{tool.license ?? "OSS"}</span> : null}
        </div>
      </Link>
  );
  if (!spotlight) return <article className={frame}>{link}</article>;
  return (
    <SpotlightCard
      className={frame}
      spotlightColor="#E2A01A"
      intensity={0.16}
      spotlightSize={200}
      softness={0.8}
      borderGlow={0.35}
      proximity={36}
      flare={false}
      grain={0}
      ambient={false}
    >
      {link}
    </SpotlightCard>
  );
}
