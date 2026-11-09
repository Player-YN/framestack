/**
 * Sponsor CTA over a blueprint grid.
 * Adapted from React Bits Pro marketing block `cta-12` ("Launch CTA over a blueprint grid"),
 * installed from the licensed @reactbits-pro registry. Harmonized to the cutting-bay palette;
 * motion entrance replaced by the lazy StaggeredHeading (React Bits Pro staggered-text);
 * terminal caret is a CSS keyframe that stops under prefers-reduced-motion.
 */
import Link from "next/link";
import { ArrowRight, Terminal } from "lucide-react";
import { StaggeredHeading } from "@/components/staggered-heading";

export function Cta12({
  eyebrow,
  title,
  description,
  primary,
  secondary,
  terminal,
}: {
  eyebrow: string;
  title: string;
  description: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
  terminal: string;
}) {
  return (
    <section className="relative w-full overflow-hidden rounded-3xl border border-border/70 bg-surface-1">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,hsl(39_39%_93%/0.06)_1px,transparent_1px),linear-gradient(to_bottom,hsl(39_39%_93%/0.06)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_75%_70%_at_50%_45%,black,transparent)]"
      />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-[hsl(40_79%_49%/0.10)] blur-[90px]" />
      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-6 py-16 text-center sm:px-10 sm:py-20">
        <p className="flex items-center gap-4">
          <span aria-hidden className="hidden font-mono text-sm text-border sm:block">+</span>
          <span className="inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
            <Terminal className="size-4 text-primary" aria-hidden />
            {eyebrow}
          </span>
          <span aria-hidden className="hidden font-mono text-sm text-border sm:block">+</span>
        </p>
        <StaggeredHeading text={title} className="mt-6 font-heading text-3xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl" />
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">{description}</p>
        <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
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
        <p className="mt-9 inline-flex max-w-full items-center gap-3 rounded-full border border-border/70 bg-background px-5 py-2.5 font-mono text-sm text-muted-foreground">
          <span className="text-primary">$</span>
          <span className="truncate text-foreground/90">{terminal}</span>
          <span aria-hidden className="hero-caret -ml-1 h-3.5 w-[7px] bg-foreground/80" />
        </p>
      </div>
    </section>
  );
}

export default Cta12;
