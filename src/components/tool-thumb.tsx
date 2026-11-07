import type { Tool } from "@/lib/types";

/** Thumbnail hotlinked from YouTube's image CDN or the vendor's own og:image. Never rehosted. */
export function thumbUrl(tool: Tool): string | null {
  if (!tool.demo) return null;
  if (tool.demo.type === "youtube") {
    const m = tool.demo.url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
    return m ? `https://i.ytimg.com/vi/${m[1]}/mqdefault.jpg` : null;
  }
  return tool.demo.url;
}

export function ToolThumb({ tool }: { tool: Tool }) {
  const src = thumbUrl(tool);
  return (
    <div className="relative aspect-[16/8] w-full overflow-hidden rounded-t-xl border-b border-border bg-surface-2">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="size-full object-cover opacity-85" />
      ) : (
        <div className="grid size-full place-items-center font-heading text-3xl font-semibold text-zinc-700">{tool.name.slice(0, 2)}</div>
      )}
      {tool.demo?.type === "youtube" ? (
        <span className="absolute bottom-2 right-2 rounded-sm bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-white">▶ demo</span>
      ) : null}
    </div>
  );
}
