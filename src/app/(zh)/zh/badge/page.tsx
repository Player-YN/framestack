import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "FrameStack 收录徽章",
  description: "在网站上嵌入「Listed on FrameStack」徽章。可选回链，感谢支持。",
  path: "/zh/badge",
  locale: "zh",
  alt: { en: "/badge", zh: "/zh/badge" },
});

const light = "https://framestack.tools/badges/listed-on-framestack-light.svg";
const dark = "https://framestack.tools/badges/listed-on-framestack-dark.svg";

export default function BadgePageZh() {
  const html = `<a href="https://framestack.tools/?ref=badge" target="_blank" rel="noopener"><img src="${light}" alt="Listed on FrameStack" width="180" height="48" /></a>`;
  const md = `[![Listed on FrameStack](${light})](https://framestack.tools/?ref=badge)`;
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 space-y-8">
      <JsonLd
        data={breadcrumbSchema([
          { name: "目录", path: "/zh" },
          { name: "收录徽章", path: "/zh/badge" },
        ])}
      />
      <h1 className="text-3xl font-semibold tracking-tight">FrameStack 收录徽章</h1>
      <p className="text-muted-foreground">
        已在 FrameStack 收录？领取徽章嵌入你的网站。回链欢迎，但不是必须。
      </p>
      <div className="flex gap-6 items-center rounded-xl border p-6 bg-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/badges/listed-on-framestack-light.svg" alt="Listed on FrameStack light" width={180} height={48} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/badges/listed-on-framestack-dark.svg" alt="Listed on FrameStack dark" width={180} height={48} className="rounded bg-slate-900 p-2" />
      </div>
      <section className="space-y-2">
        <h2 className="text-lg font-medium">HTML</h2>
        <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs">{html}</pre>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-medium">Markdown</h2>
        <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs">{md}</pre>
      </section>
    </div>
  );
}
