"use client";

import { Play } from "lucide-react";
import { useState } from "react";
import { ToolLogoPad } from "@/components/hotlink-image";
import { useOptionalI18n } from "@/components/i18n-context";
import type { Demo, Locale } from "@/lib/types";

function youtubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}

function cleanUrl(raw: string): string {
  return raw.replaceAll("&amp;", "&");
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

/**
 * Click-to-load YouTube (no iframe until clicked) or hotlinked official image preview
 * seated cleanly on a luminous warm-linen museum studio mat (`fs-linen-mat`).
 * ZERO black letterbox bars!
 */
export function DemoMedia({ demo, name, locale }: { demo: Demo; name: string; locale: Locale }) {
  const i18n = useOptionalI18n();
  const [play, setPlay] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const zh = locale === "zh" || locale === "zh-Hant";
  const id = demo.type === "youtube" ? youtubeId(demo.url) : null;
  const host = id ? "youtube.com" : hostLabel(demo.source.replace(/^og:image of\s*/i, ""), demo.url);
  const imgUrl = cleanUrl(demo.url);

  return (
    <figure className="flex flex-col gap-2">
      <div className="fs-linen-mat relative aspect-video w-full overflow-hidden rounded-2xl border border-[rgba(15,17,21,0.08)] shadow-[0_14px_34px_-20px_rgba(15,17,21,0.18)]">
        {!ready && !play ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center gap-2.5"
          >
            <ToolLogoPad host={host !== "youtube.com" ? host : undefined} name={name} size={56} />
            <span className="font-display text-sm font-bold text-[#4A4F5A]">{name}</span>
          </div>
        ) : null}

        {id ? (
          play ? (
            <iframe
              className="absolute inset-0 z-10 size-full border-0"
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
              className="group absolute inset-0 z-10 flex cursor-pointer items-center justify-center"
              aria-label={zh ? `播放 ${name} 演示` : `Play ${name} demo`}
            >
              {failed ? null : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  ref={(node) => markReady(node, setReady)}
                  src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
                  alt={`${name} demo video thumbnail`}
                  className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  width={480}
                  height={360}
                  loading="eager"
                  decoding="async"
                  onLoad={() => setReady(true)}
                  onError={() => setFailed(true)}
                />
              )}
              <span className="absolute grid size-14 place-items-center rounded-full bg-white/95 text-[#FF3D1F] shadow-[0_14px_34px_-10px_rgba(15,17,21,0.38)] transition-transform duration-250 ease-[cubic-bezier(0.34,1.38,0.64,1)] group-hover:scale-110">
                <Play className="ms-0.5 size-6 fill-current" aria-hidden />
              </span>
            </button>
          )
        ) : failed ? null : (
          <div className="relative z-10 flex size-full items-center justify-center p-4 sm:p-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={(node) => markReady(node, setReady)}
              src={imgUrl}
              alt={`${name} official preview`}
              className="max-h-full max-w-full rounded-xl object-contain shadow-[0_18px_42px_-18px_rgba(15,17,21,0.28)]"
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

      <figcaption className="flex items-center justify-between gap-2 px-1 font-mono text-[11.5px] text-[#6B717E]">
        <span>{i18n?.dict.tool.officialPreview ?? (zh ? "官方预览" : "Official preview")}</span>
        <a
          href={imgUrl}
          rel="noopener nofollow"
          target="_blank"
          dir="ltr"
          className="truncate underline-offset-4 [unicode-bidi:isolate] hover:text-[#FF3D1F] hover:underline"
        >
          {host} ↗
        </a>
      </figcaption>
    </figure>
  );
}
