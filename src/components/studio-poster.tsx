import { ToolLogoPad } from "@/components/hotlink-image";
import { cn } from "@/lib/utils";

interface PastelPosterPalette {
  bg: string;
  pillBg: string;
  pillText: string;
  pillBorder: string;
  orb: string;
}

/**
 * Curated warm-pastel editorial studio washes (ZERO dark/black mechanical boxes!).
 */
const PASTEL_PALETTES: PastelPosterPalette[] = [
  {
    bg: "linear-gradient(155deg, #F2F7F4 0%, #E7F0EA 100%)",
    pillBg: "rgba(15, 139, 95, 0.09)",
    pillText: "#0F8B5F",
    pillBorder: "rgba(15, 139, 95, 0.2)",
    orb: "rgba(255, 255, 255, 0.9)",
  },
  {
    bg: "linear-gradient(155deg, #F1F4FC 0%, #E6ECF8 100%)",
    pillBg: "rgba(30, 77, 255, 0.08)",
    pillText: "#1E4DFF",
    pillBorder: "rgba(30, 77, 255, 0.18)",
    orb: "rgba(255, 255, 255, 0.92)",
  },
  {
    bg: "linear-gradient(155deg, #FCF4EE 0%, #F7E8DE 100%)",
    pillBg: "rgba(255, 61, 31, 0.09)",
    pillText: "#C82C13",
    pillBorder: "rgba(255, 61, 31, 0.2)",
    orb: "rgba(255, 255, 255, 0.9)",
  },
  {
    bg: "linear-gradient(155deg, #FAF6EC 0%, #F1E9D6 100%)",
    pillBg: "rgba(185, 122, 0, 0.1)",
    pillText: "#8F5E00",
    pillBorder: "rgba(185, 122, 0, 0.22)",
    orb: "rgba(255, 255, 255, 0.9)",
  },
  {
    bg: "linear-gradient(155deg, #F4F2FA 0%, #EAE6F5 100%)",
    pillBg: "rgba(91, 65, 184, 0.09)",
    pillText: "#5B41B8",
    pillBorder: "rgba(91, 65, 184, 0.2)",
    orb: "rgba(255, 255, 255, 0.92)",
  },
  {
    bg: "linear-gradient(155deg, #F0F6F6 0%, #E4EFEF 100%)",
    pillBg: "rgba(12, 110, 99, 0.09)",
    pillText: "#0C6E63",
    pillBorder: "rgba(12, 110, 99, 0.2)",
    orb: "rgba(255, 255, 255, 0.9)",
  },
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function formatCategoryBadge(categories?: string[], controlSurface?: string[]): string {
  if (controlSurface?.includes("mcp")) return "MCP Server";
  if (controlSurface?.includes("api")) return "API";
  if (controlSurface?.includes("cli")) return "CLI";
  if (controlSurface?.includes("sdk")) return "SDK";
  if (categories?.length) return categories[0].replace(/-/g, " ");
  return "AI Video Tool";
}

/**
 * Luminous warm-pastel Editorial Brand Poster keyed by tool slug.
 * Renders the REAL BIG BRAND LOGO (`ToolLogoPad` size 56) centered over soft sage/sky/peach/cream/lavender-mist
 * washes with crisp tool name, domain pill, and category micro-pill.
 * Replaces all legacy dark mechanical boxes and circuit diagrams.
 */
export function StudioPoster({
  slug,
  name,
  host,
  categories,
  controlSurface,
  compact = false,
  className,
}: {
  slug?: string;
  name: string;
  host?: string;
  categories?: string[];
  controlSurface?: string[];
  compact?: boolean;
  className?: string;
}) {
  const seed = hashString(slug || name);
  const palette = PASTEL_PALETTES[seed % PASTEL_PALETTES.length];
  const badge = formatCategoryBadge(categories, controlSurface);
  const primaryCat = categories?.[0]?.replace(/-/g, " ");

  return (
    <div
      aria-hidden
      className={cn(
        "relative flex size-full select-none flex-col items-center justify-center overflow-hidden px-4 py-5 text-center",
        className,
      )}
      style={{ background: palette.bg }}
    >
      {/* Soft luminous gallery skylight highlight */}
      <span
        className="pointer-events-none absolute -end-10 -top-10 size-44 rounded-full"
        style={{
          background: `radial-gradient(circle, ${palette.orb} 0%, rgba(255,255,255,0) 72%)`,
        }}
      />
      <span
        className="pointer-events-none absolute -bottom-12 -start-8 size-36 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(255,255,255,0.65) 0%, rgba(255,255,255,0) 72%)",
        }}
      />

      <div className="relative z-10 flex max-w-[90%] flex-col items-center gap-2.5">
        <ToolLogoPad
          host={host}
          name={name}
          size={compact ? 48 : 56}
          className={cn(
            "border-[#0F1115]/[0.08] shadow-[0_14px_28px_-12px_rgba(15,17,21,0.2)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.38,0.64,1)] group-hover:-translate-y-0.5 group-hover:scale-105",
            compact ? "size-11 rounded-xl p-2" : "size-14 rounded-2xl p-2.5",
          )}
        />

        {!compact ? (
          <div className="flex flex-col items-center gap-1.5">
            <span className="line-clamp-1 font-display text-[15px] font-bold leading-tight tracking-[-0.02em] text-[#0F1115]">
              {name}
            </span>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {host ? (
                <span
                  dir="ltr"
                  className="max-w-[160px] truncate rounded-full border border-[#0F1115]/[0.08] bg-white/80 px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#4A4F5A] [unicode-bidi:isolate]"
                >
                  {host}
                </span>
              ) : null}
              <span
                className="inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em]"
                style={{
                  backgroundColor: palette.pillBg,
                  color: palette.pillText,
                  borderColor: palette.pillBorder,
                }}
              >
                {badge !== primaryCat && primaryCat ? badge : primaryCat || badge}
              </span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
