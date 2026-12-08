import Link from "next/link";
import { Hero20 } from "@/components/blocks/hero-20";
import { CopyButton } from "@/components/copy-button";
import { Crumbs } from "@/components/crumbs";
import { pageMetadata } from "@/lib/metadata";
import { JsonLd, breadcrumbSchema } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Listed on FrameStack badge",
  description:
    "Embed a light or dark Listed on FrameStack badge on your docs, GitHub README, or launch page. Optional backlink appreciated.",
  path: "/badge",
  alt: { en: "/badge", zh: "/zh/badge" },
});

const light = "https://framestack.tools/badges/listed-on-framestack-light.svg";
const dark = "https://framestack.tools/badges/listed-on-framestack-dark.svg";

export default function BadgePage() {
  const htmlLight = `<a href="https://framestack.tools/?ref=badge" target="_blank" rel="noopener"><img src="${light}" alt="Listed on FrameStack" width="180" height="48" /></a>`;
  const htmlDark = `<a href="https://framestack.tools/?ref=badge" target="_blank" rel="noopener"><img src="${dark}" alt="Listed on FrameStack" width="180" height="48" /></a>`;
  const mdLight = `[![Listed on FrameStack](${light})](https://framestack.tools/?ref=badge)`;
  const mdDark = `[![Listed on FrameStack](${dark})](https://framestack.tools/?ref=badge)`;

  return (
    <div className="mx-auto flex max-w-content flex-col gap-10 px-4 py-10">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/" },
          { name: "Badge", path: "/badge" },
        ])}
      />
      <Crumbs items={[{ name: "Directory", href: "/" }, { name: "Badge" }]} />

      <Hero20
        eyebrow="Vendor assets · SVG badges"
        title="Listed on FrameStack badge"
        description={
          <p>
            Verified in the FrameStack directory? Embed a crisp light or dark badge on your documentation, GitHub README, or launch page so technical buyers can inspect your evidence profile directly. A backlink is appreciated and never required for listing.
          </p>
        }
        actions={
          <>
            <Link href="/submit" className="btn-secondary rounded-full px-5 text-sm">
              Submit a tool for free
            </Link>
            <Link href="/sponsor" className="btn-primary rounded-full px-5 text-sm">
              Explore sponsor slots
            </Link>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel flex flex-col gap-5 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-semibold text-foreground">Light badge</h2>
            <span className="font-mono text-xs text-muted-foreground">For light docs &amp; pages</span>
          </div>
          <div className="flex items-center justify-center rounded-xl border border-border/60 bg-white p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/badges/listed-on-framestack-light.svg" alt="Listed on FrameStack light" width={180} height={48} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">HTML</h3>
              <CopyButton text={htmlLight} label="Copy HTML" copiedLabel="Copied" />
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">{htmlLight}</pre>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">Markdown</h3>
              <CopyButton text={mdLight} label="Copy Markdown" copiedLabel="Copied" />
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">{mdLight}</pre>
          </div>
        </section>

        <section className="panel flex flex-col gap-5 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-semibold text-foreground">Dark badge</h2>
            <span className="font-mono text-xs text-muted-foreground">For dark UIs &amp; READMEs</span>
          </div>
          <div className="flex items-center justify-center rounded-xl border border-border/60 bg-slate-950 p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/badges/listed-on-framestack-dark.svg" alt="Listed on FrameStack dark" width={180} height={48} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">HTML</h3>
              <CopyButton text={htmlDark} label="Copy HTML" copiedLabel="Copied" />
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">{htmlDark}</pre>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">Markdown</h3>
              <CopyButton text={mdDark} label="Copy Markdown" copiedLabel="Copied" />
            </div>
            <pre className="overflow-x-auto rounded-lg border border-border/60 bg-background/60 p-3.5 font-mono text-xs text-foreground/90">{mdDark}</pre>
          </div>
        </section>
      </div>
    </div>
  );
}
