"use client";

import { useState } from "react";
import type { Demo, Locale } from "@/lib/types";

function youtubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}


function zhSource(source: string): string {
  return source
    .replace(/^embedded on official site\s*/i, "官网内嵌 ")
    .replace(/^og:image of\s*/i, "官网 og:image：")
    .replace(/\(official Open Graph image\)/i, "（官方 Open Graph 图）")
    .replace(/^official site$/i, "官网")
    .replace(/hotlinked from /i, "热链自 ");
}
function zhLicense(license: string): string {
  return license
    .replace(/YouTube standard license; embed only/i, "YouTube 标准许可；仅嵌入，不转存")
    .replace(/Hotlinked from Kapwing CDN; not rehosted/i, "热链自 Kapwing CDN；不转存")
    .replace(/vendor-owned; use as linked preview\/fair-use attribution, do not rehost without permission/i, "厂商所有；仅作外链预览，未经许可不转存")
    .replace(/not rehosted/i, "不转存");
}

function markReady(img: HTMLImageElement | null, setReady: (ready: boolean) => void) {
  if (img?.complete && img.naturalWidth > 0) setReady(true);
}

/** Click-to-load YouTube (no iframe until clicked) or a hotlinked official image with credit. Never rehosted. */
export function DemoMedia({ demo, name, locale }: { demo: Demo; name: string; locale: Locale }) {
  const [play, setPlay] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const zh = locale === "zh";
  const id = demo.type === "youtube" ? youtubeId(demo.url) : null;
  const initials = name.replace(/[^A-Za-z0-9\u4e00-\u9fff]/g, "").slice(0, 2) || name.slice(0, 2);
  return (
    <figure className="flex flex-col gap-2">
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-surface-2">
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
            <button type="button" onClick={() => setPlay(true)} className="group absolute inset-0 z-10" aria-label={zh ? `播放 ${name} 演示` : `Play ${name} demo`}>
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
              <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-primary bg-background/80 text-2xl text-primary transition-transform group-hover:scale-105">▶</span>
            </button>
          )
        ) : (
          failed ? null : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            ref={(node) => markReady(node, setReady)}
            src={demo.url}
            alt={`${name} official preview image`}
            className="relative z-10 size-full object-contain"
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
          )
        )}
      </div>
      <figcaption className="font-mono text-sm text-muted-foreground">
        {zh ? "来源：" : "Source: "}
        <a href={demo.url} rel="noopener nofollow" target="_blank" className="underline hover:text-foreground">
          {zh ? zhSource(demo.source) : demo.source}
        </a>
        {" · "}
        {zh ? zhLicense(demo.license) : demo.license}
      </figcaption>
    </figure>
  );
}
