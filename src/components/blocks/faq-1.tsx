/**
 * Two-column FAQ with a sticky title.
 * Adapted from React Bits Pro marketing block `faq-1` (licensed @reactbits-pro registry).
 * Harmonized for FrameStack: answers are server-rendered inside native <details> so they are
 * in the HTML for crawlers and FAQPage JSON-LD stays truthful; the chevron rotation is CSS-only
 * and disabled under prefers-reduced-motion. No client JS.
 */
import { ChevronDown } from "lucide-react";

export interface FaqItem {
  q: string;
  a: string;
}

export function Faq1({ title, description, items, id }: { title: string; description?: string; items: FaqItem[]; id?: string }) {
  return (
    <section id={id} className="w-full scroll-mt-24">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div className="flex flex-col gap-3 lg:sticky lg:top-28 lg:self-start">
          <h2 className="h2">{title}</h2>
          {description ? <p className="max-w-[28ch] text-lg leading-relaxed text-muted-foreground">{description}</p> : null}
        </div>
        <div className="flex flex-col border-t border-border/60">
          {items.map((f, i) => (
            <details key={f.q} className="group border-b border-border/60" {...(i === 0 ? { open: true } : {})}>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-6 text-left marker:hidden [&::-webkit-details-marker]:hidden">
                <span className="text-lg font-medium text-foreground transition-colors duration-200 group-hover:text-primary">{f.q}</span>
                <ChevronDown className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
              </summary>
              <p className="pb-6 pr-8 text-base leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Faq1;
