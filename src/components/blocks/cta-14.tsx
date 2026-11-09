/**
 * Submit CTA: dark split panel with a tag marquee.
 * Adapted from React Bits Pro marketing block `cta-14` ("Dark split CTA with a tag marquee"),
 * installed from the licensed @reactbits-pro registry. Harmonized: the marquee lists real hub
 * keywords and is CSS-only (pauses on hover/focus, static under prefers-reduced-motion);
 * the free-vs-paid comparison states only what the submit flow actually offers.
 */
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { StaggeredHeading } from "@/components/staggered-heading";

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border border-border/60 bg-background/40 px-4 py-1.5 text-base text-foreground/80">
      <span className="size-1 rounded-full bg-primary/70" aria-hidden />
      {children}
    </span>
  );
}

export function Cta14({
  eyebrow,
  title,
  description,
  primary,
  secondary,
  note,
  points,
  tags,
}: {
  eyebrow: string;
  title: string;
  description: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
  note?: string;
  points: { title: string; body: string }[];
  tags: string[];
}) {
  const half = Math.ceil(tags.length / 2);
  const rows = [tags.slice(0, half), tags.slice(half)];
  return (
    <section className="relative w-full overflow-hidden rounded-3xl bg-[hsl(30_21%_9%)] ring-1 ring-border/60">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/4 h-[26rem] w-[26rem] rounded-full bg-[hsl(40_79%_49%/0.07)] blur-3xl" />
      <div className="relative grid grid-cols-1 gap-12 px-6 py-12 sm:px-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16 lg:px-14 lg:py-16">
        <div className="max-w-xl">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
          <StaggeredHeading text={title} className="mt-5 font-heading text-3xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl" />
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">{description}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href={primary.href} className="btn-primary w-full rounded-full px-7 sm:w-auto">
              {primary.label}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            {secondary ? (
              <Link href={secondary.href} className="btn-secondary w-full rounded-full px-7 sm:w-auto">
                {secondary.label}
              </Link>
            ) : null}
          </div>
          {note ? <p className="mt-6 text-base text-muted-foreground">{note}</p> : null}
        </div>
        <div className="flex w-full min-w-0 flex-col gap-6">
          <ul className="flex flex-col gap-3">
            {points.map((p) => (
              <li key={p.title} className="flex items-start gap-3 rounded-2xl border border-border/60 bg-background/30 p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-border/60 bg-surface-2 text-primary">
                  <Check className="size-4" aria-hidden />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-base font-semibold text-foreground">{p.title}</span>
                  <span className="text-base text-muted-foreground">{p.body}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="marquee-group flex flex-col gap-3 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]" aria-hidden>
            {rows.map((row, i) => (
              <div key={i} className={i === 0 ? "marquee-track" : "marquee-track marquee-reverse"}>
                {[...row, ...row].map((t, j) => (
                  <Tag key={`${t}-${j}`}>{t}</Tag>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Cta14;
