/**
 * Hub grid: category cards with icons, counts and a CTA.
 * Adapted from React Bits Pro marketing block `features-5` ("Six-card grid with icons and CTAs"),
 * installed from the licensed @reactbits-pro registry. Harmonized: shared-border bento grid,
 * real hubs + live counts, every card is a crawlable link; entrance motion dropped (server-only).
 */
import Link from "next/link";
import {
  ArrowUpRight,
  Blocks,
  Bot,
  Captions,
  Code2,
  Film,
  LayoutGrid,
  MessagesSquare,
  Plug,
  Scissors,
  Sparkles,
  Terminal,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  "chat-editors": MessagesSquare,
  "agent-native-editors": Bot,
  "mcp-servers": Plug,
  "agent-skills": Terminal,
  "code-frameworks": Code2,
  "video-apis": Blocks,
  "nle-plugins": Film,
  "silence-cutters": Scissors,
  "captions-shorts": Captions,
  "prompt-to-video": Sparkles,
  "generative-edit": Wand2,
};

export interface HubCard {
  slug: string;
  href: string;
  title: string;
  keyword: string;
  count: number;
}

export function Features5({
  id,
  title,
  description,
  cards,
  all,
  countLabel,
}: {
  id?: string;
  title: string;
  description: string;
  cards: HubCard[];
  all: { href: string; title: string; description: string };
  countLabel: string;
}) {
  return (
    <section id={id} className="relative w-full scroll-mt-24">
      <div className="mb-8 max-w-3xl">
        <h2 className="h2">{title}</h2>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <ul className="grid grid-cols-1 overflow-hidden rounded-3xl border border-border/70 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = icons[card.slug] ?? LayoutGrid;
          return (
            <li key={card.slug} className="-mb-px -mr-px border-b border-r border-border/70">
              <Link
                href={card.href}
                className="group flex h-full min-h-44 flex-col gap-4 bg-surface-1 p-6 transition-colors duration-200 hover:bg-surface-2 focus-visible:bg-surface-2"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="grid size-12 place-items-center rounded-xl border border-border/70 bg-background text-primary">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <span className="rounded-full bg-surface-3 px-2.5 py-0.5 font-mono text-sm tabular-nums text-foreground/90" aria-label={`${card.count} ${countLabel}`}>
                    {card.count}
                  </span>
                </span>
                <span className="flex flex-col gap-1.5">
                  <span className="text-lg font-semibold leading-snug tracking-tight text-foreground group-hover:text-primary">{card.title}</span>
                  <span className="text-base text-muted-foreground">{card.keyword}</span>
                </span>
                <ArrowUpRight className="mt-auto size-5 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transition-none" aria-hidden />
              </Link>
            </li>
          );
        })}
        <li className={cn("-mb-px -mr-px border-b border-r border-border/70")}>
          <Link href={all.href} className="group flex h-full min-h-44 flex-col justify-between gap-4 bg-primary p-6 text-primary-foreground transition-[filter] hover:brightness-110">
            <span className="grid size-12 place-items-center rounded-xl bg-primary-foreground/10">
              <LayoutGrid className="size-6" aria-hidden />
            </span>
            <span className="flex flex-col gap-1.5">
              <span className="text-lg font-semibold leading-snug">{all.title}</span>
              <span className="text-base opacity-85">{all.description}</span>
            </span>
          </Link>
        </li>
      </ul>
    </section>
  );
}

export default Features5;
