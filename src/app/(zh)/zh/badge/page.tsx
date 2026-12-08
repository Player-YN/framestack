import Link from "next/link";
import { Hero20 } from "@/components/blocks/hero-20";
import { CopyButton } from "@/components/copy-button";
import { Crumbs } from "@/components/crumbs";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "FrameStack 收录徽章",
  description: "在网站、文档或 GitHub README 上嵌入浅色或深色「Listed on FrameStack」徽章。可选回链，感谢支持。",
  path: "/zh/badge",
  locale: "zh",
  alt: { en: "/badge", zh: "/zh/badge" },
});

const light = "https://framestack.tools/badges/listed-on-framestack-light.svg";
const dark = "https://framestack.tools/badges/listed-on-framestack-dark.svg";

export default function BadgePageZh() {
  const htmlLight = `<a href="https://framestack.tools/?ref=badge" target="_blank" rel="noopener"><img src="${light}" alt="Listed on FrameStack" width="180" height="48" /></a>`;
  const htmlDark = `<a href="https://framestack.tools/?ref=badge" target="_blank" rel="noopener"><img src="${dark}" alt="Listed on FrameStack" width="180" height="48" /></a>`;
  const mdLight = `[![Listed on FrameStack](${light})](https://framestack.tools/?ref=badge)`;
  const mdDark = `[![Listed on FrameStack](${dark})](https://framestack.tools/?ref=badge)`;

  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "目录", path: "/zh" },
          { name: "收录徽章", path: "/zh/badge" },
        ])}
      />
      <Crumbs items={[{ name: "目录", href: "/zh" }, { name: "收录徽章" }]} />

      <Hero20
        eyebrow="厂商素材 · SVG 徽章"
        title="FrameStack 收录徽章"
        description={
          <p>
            已在 FrameStack 收录并通过核验？复制下方浅色或深色徽章代码嵌入官网、文档或 GitHub README，方便开发者一键查看你的官网核验档案。回链欢迎，但从不作为收录前提。
          </p>
        }
        actions={
          <>
            <Link href="/zh/submit" className="btn-secondary rounded-full px-5 text-sm">
              免费提交收录
            </Link>
            <Link href="/zh/sponsor" className="btn-primary rounded-full px-5 text-sm">
              查看赞助位
            </Link>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel flex flex-col gap-5 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-semibold text-foreground">浅色徽章</h2>
            <span className="font-mono text-xs text-muted-foreground">适用于浅色页面与文档</span>
          </div>
          <div className="flex items-center justify-center rounded-xl border border-border/60 bg-white p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/badges/listed-on-framestack-light.svg" alt="Listed on FrameStack light" width={180} height={48} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">HTML</h3>
              <CopyButton text={htmlLight} label="复制 HTML" copiedLabel="已复制" />
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">{htmlLight}</pre>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">Markdown</h3>
              <CopyButton text={mdLight} label="复制 Markdown" copiedLabel="已复制" />
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">{mdLight}</pre>
          </div>
        </section>

        <section className="panel flex flex-col gap-5 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-semibold text-foreground">深色徽章</h2>
            <span className="font-mono text-xs text-muted-foreground">适用于深色界面与 README</span>
          </div>
          <div className="flex items-center justify-center rounded-xl border border-border/60 bg-slate-950 p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/badges/listed-on-framestack-dark.svg" alt="Listed on FrameStack dark" width={180} height={48} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">HTML</h3>
              <CopyButton text={htmlDark} label="复制 HTML" copiedLabel="已复制" />
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">{htmlDark}</pre>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">Markdown</h3>
              <CopyButton text={mdDark} label="复制 Markdown" copiedLabel="已复制" />
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">{mdDark}</pre>
          </div>
        </section>
      </div>
    </div>
  );
}
