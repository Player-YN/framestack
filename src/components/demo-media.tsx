"use client";

import { useState } from "react";
import { useOptionalI18n } from "@/components/i18n-context";
import type { Demo, Locale } from "@/lib/types";

function youtubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}

function hostLabel(url: string, fallback: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return fallback.replace(/^og:image of\s*/i, "").replace(/^https?:\/\//i, "").split("/")[0] || "vendor site";
  }
}

function markReady(img: HTMLImageElement | null, setReady: (ready: boolean) => void) {
  if (img?.complete && img.naturalWidth > 0) setReady(true);
}

/** Click-to-load YouTube (no iframe until clicked) or a hotlinked official image preview. Never rehosted. */
export function DemoMedia({ demo, name, locale }: { demo: Demo; name: string; locale: Locale }) {
  const i18n = useOptionalI18n();
  const [play, setPlay] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const zh = locale === "zh";
  const id = demo.type === "youtube" ? youtubeId(demo.url) : null;
  const initials = name.replace(/[^A-Za-z0-9\u4e00-\u9fff]/g, "").slice(0, 2) || name.slice(0, 2);
  const host = id ? "youtube.com" : hostLabel(demo.source.replace(/^og:image of\s*/i, ""), demo.url);

  return (
    <figure className="flex flex-col gap-2">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border/70 bg-surface-2">
        {!ready && !play ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-0 grid place-items-center bg-surface-2 font-heading text-3xl font-semibold text-muted-foreground/40"
          >
            {initials}
          </div>
        ) : null}
        {id ? (
          play ? (
            <iframe
              className="absolute inset-0 z-10 size-full"
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
              title={`${name} demo`}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              onLoad={() => setReady(true)}
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlay(true)}
              className="group absolute inset-0 z-10"
              aria-label={zh ? `播放 ${name} 演示` : `Play ${name} demo`}
            >
              {failed ? null : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  ref={(node) => markReady(node, setReady)}
                  src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
                  alt={`${name} demo video thumbnail`}
                  className="size-full object-cover"
                  width={480}
                  height={360}
                  loading="eager"
                  decoding="async"
                  onLoad={() => setReady(true)}
                  onError={() => setFailed(true)}
                />
              )}
              <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-primary bg-background/80 text-2xl text-primary transition-transform group-hover:scale-105">
                ▶
              </span>
            </button>
          )
        ) : failed ? null : (
          <div className="relative z-10 flex size-full items-center justify-center bg-[#181410] p-4 sm:p-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={(node) => markReady(node, setReady)}
              src={demo.url}
              alt={`${name} official preview`}
              className="max-h-full max-w-full rounded-lg object-contain"
              width={1280}
              height={720}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              onLoad={() => setReady(true)}
              onError={() => {
                setReady(false);
                setFailed(true);
              }}
            />
          </div>
        )}
      </div>
      <figcaption className="flex items-center justify-between gap-2 font-mono text-xs text-muted-foreground">
        <span>{i18n?.dict.tool.officialPreview ?? (zh ? "官方预览" : "Official preview")}</span>
        <a
          href={demo.url}
          rel="noopener nofollow"
          target="_blank"
          dir="ltr"
          className="truncate underline-offset-4 [unicode-bidi:isolate] hover:text-foreground hover:underline"
        >
          {host} ↗
        </a>
      </figcaption>
    </figure>
  );
}
