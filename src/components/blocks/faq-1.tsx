/**
 * Two-column FAQ with sticky title — Pure Warm Daylight Archival Gallery edition.
 * Server-rendered native <details> so answers remain crawlable and FAQPage JSON-LD stays truthful.
 * Zero extra imports so node:test transpilation in page-faq.test.ts succeeds standalone.
 */
import { ChevronDown } from "lucide-react";

export interface FaqItem {
  q: string;
  a: string;
}

export function Faq1({ title, description, items, id }: { title: string; description?: string; items: FaqItem[]; id?: string }) {
  return (
    <section id={id} className="w-full scroll-mt-24">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_2fr] lg:gap-14">
        <div className="flex flex-col gap-2.5 lg:sticky lg:top-24 lg:self-start">
          <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#0F1115] sm:text-3xl">
            {title}
          </h2>
          {description ? (
            <p className="max-w-[30ch] text-[15px] leading-relaxed text-[#4A4F5A]">{description}</p>
          ) : null}
        </div>
        <div className="flex flex-col overflow-hidden rounded-3xl border border-[rgba(15,17,21,0.08)] bg-white px-5 shadow-[0_12px_32px_-18px_rgba(15,17,21,0.1)] sm:px-7">
          {items.map((f, i) => (
            <details
              key={f.q}
              className="group border-b border-[rgba(15,17,21,0.08)] last:border-b-0"
              {...(i === 0 ? { open: true } : {})}
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5 text-start marker:hidden [&::-webkit-details-marker]:hidden">
                <span className="font-display text-[16.5px] font-semibold leading-snug text-[#0F1115] transition-colors duration-200 group-hover:text-[#FF3D1F]">
                  {f.q}
                </span>
                <ChevronDown
                  className="mt-1 size-5 shrink-0 text-[#6B717E] transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none"
                  aria-hidden
                />
              </summary>
              <p className="pb-5 pe-8 text-[14.5px] leading-relaxed text-[#4A4F5A]">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Faq1;
