import { getTool, score } from "@/lib/catalog";

export const runtime = "nodejs";

const SURFACE_ORDER = [
  "mcp",
  "api",
  "cli",
  "sdk",
  "skill",
  "scripting-api",
  "plugin",
  "no-code",
  "chat",
  "app",
] as const;

const SURFACE_LABELS: Record<string, string> = {
  mcp: "MCP",
  api: "API",
  cli: "CLI",
  sdk: "SDK",
  skill: "Skill",
  "scripting-api": "Script API",
  plugin: "NLE Plugin",
  "no-code": "No-code",
  chat: "Chat",
  app: "GUI",
};

function surfaceRank(surface: string): number {
  const index = SURFACE_ORDER.indexOf(surface as (typeof SURFACE_ORDER)[number]);
  return index === -1 ? SURFACE_ORDER.length : index;
}

function topSurfaces(surfaces: string[]): string[] {
  const unique = [...new Set(surfaces)];
  return unique
    .toSorted((a, b) => surfaceRank(a) - surfaceRank(b) || a.localeCompare(b))
    .slice(0, 2)
    .map((surface) => SURFACE_LABELS[surface] ?? surface);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function charWidth(ch: string): number {
  if (ch === " ") return 3.6;
  if ("iIl1!|.,:;'`".includes(ch)) return 3.8;
  if ("fjrt()-[]/\\·".includes(ch)) return 4.6;
  if ("mwMW@%&".includes(ch)) return 9.6;
  if (ch >= "A" && ch <= "Z") return 7.4;
  if (ch >= "0" && ch <= "9") return 6.7;
  return 6.4;
}

function measureTextWidth(text: string): number {
  let width = 0;
  for (const ch of text) {
    width += charWidth(ch);
  }
  return Math.ceil(width);
}

function renderBadgeSvg({
  leftText,
  rightText,
  verified,
  theme,
}: {
  leftText: string;
  rightText: string;
  verified: boolean;
  theme: "light" | "dark";
}): string {
  const height = 24;
  const iconWidth = 12;
  const iconGap = 6;
  const leftPadStart = 8;
  const leftPadEnd = 9;
  const rightPadStart = 9;
  const rightPadEnd = 9;

  const leftTextWidth = measureTextWidth(leftText);
  const rightTextWidth = measureTextWidth(rightText);

  const leftWidth = leftPadStart + iconWidth + iconGap + leftTextWidth + leftPadEnd;
  const rightWidth = rightPadStart + rightTextWidth + rightPadEnd;
  const totalWidth = leftWidth + rightWidth;

  const palette =
    theme === "light"
      ? {
          leftBg: "#f4f4f5",
          leftFg: "#18181b",
          rightBg: verified ? "#047857" : "#e4e4e7",
          rightFg: verified ? "#ffffff" : "#18181b",
          rightShadow: verified ? "#022c22" : "none",
          leftShadow: "none",
          border: "#d4d4d8",
          divider: "#d4d4d8",
          icon: "#18181b",
        }
      : {
          leftBg: "#18181b",
          leftFg: "#f4f4f5",
          rightBg: verified ? "#047857" : "#27272a",
          rightFg: "#ffffff",
          rightShadow: "#09090b",
          leftShadow: "#09090b",
          border: "#3f3f46",
          divider: "#3f3f46",
          icon: "#f4f4f5",
        };

  const safeLeft = escapeXml(leftText);
  const safeRight = escapeXml(rightText);
  const ariaLabel = escapeXml(`${leftText} | ${rightText}`);
  const leftTextX = leftPadStart + iconWidth + iconGap;
  const rightCenterX = (leftWidth + rightWidth / 2).toFixed(1);

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${height}" viewBox="0 0 ${totalWidth} ${height}" role="img" aria-label="${ariaLabel}">`,
    `  <title>${ariaLabel}</title>`,
    `  <defs>`,
    `    <linearGradient id="fs-sheen" x2="0" y2="100%">`,
    `      <stop offset="0" stop-color="#ffffff" stop-opacity="0.08"/>`,
    `      <stop offset="1" stop-color="#000000" stop-opacity="0.1"/>`,
    `    </linearGradient>`,
    `    <clipPath id="fs-clip">`,
    `      <rect width="${totalWidth}" height="${height}" rx="5"/>`,
    `    </clipPath>`,
    `  </defs>`,
    `  <g clip-path="url(#fs-clip)">`,
    `    <rect width="${leftWidth}" height="${height}" fill="${palette.leftBg}"/>`,
    `    <rect x="${leftWidth}" width="${rightWidth}" height="${height}" fill="${palette.rightBg}"/>`,
    `    <rect x="${leftWidth}" width="1" height="${height}" fill="${palette.divider}" opacity="0.6"/>`,
    `    <rect width="${totalWidth}" height="${height}" fill="url(#fs-sheen)"/>`,
    `  </g>`,
    `  <rect x="0.5" y="0.5" width="${totalWidth - 1}" height="${height - 1}" rx="4.5" fill="none" stroke="${palette.border}"/>`,
    `  <g transform="translate(8 6)" fill="none" stroke="${palette.icon}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">`,
    `    <rect x="0.75" y="3.75" width="10.5" height="7.5" rx="1.5"/>`,
    `    <path d="M2.5 2h7M4 0.5h4"/>`,
    `    <path d="M5 5.75v3.5l3-1.75z" fill="${palette.icon}" stroke="none"/>`,
    `  </g>`,
    `  <g font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11" font-weight="600" text-rendering="geometricPrecision">`,
    palette.leftShadow !== "none"
      ? `    <text x="${leftTextX}" y="16.5" fill="${palette.leftShadow}" opacity="0.35">${safeLeft}</text>`
      : "",
    `    <text x="${leftTextX}" y="15.5" fill="${palette.leftFg}">${safeLeft}</text>`,
    palette.rightShadow !== "none"
      ? `    <text x="${rightCenterX}" y="16.5" text-anchor="middle" fill="${palette.rightShadow}" opacity="0.35">${safeRight}</text>`
      : "",
    `    <text x="${rightCenterX}" y="15.5" text-anchor="middle" fill="${palette.rightFg}">${safeRight}</text>`,
    `  </g>`,
    `</svg>`,
  ]
    .filter(Boolean)
    .join("\n");
}

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug: rawSlug } = await context.params;
  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {
    // Keep raw slug if percent-decoding fails.
  }
  slug = slug.trim().toLowerCase();

  const url = new URL(request.url);
  const theme = url.searchParams.get("theme") === "light" ? "light" : "dark";

  const tool = getTool(slug);
  let leftText = "FrameStack";
  let rightText = "AI Video Directory";
  let verified = false;

  if (tool) {
    const receipts = score(tool);
    const surfaces = topSurfaces(tool.controlSurface ?? []);
    if (receipts > 0) {
      leftText = "FrameStack Verified";
      rightText = [`${receipts} ${receipts === 1 ? "receipt" : "receipts"}`, ...surfaces].join(" · ");
      verified = true;
    } else {
      leftText = "FrameStack Listed";
      rightText = surfaces.length > 0 ? surfaces.join(" · ") : "AI Video Directory";
    }
  }

  const svg = renderBadgeSvg({ leftText, rightText, verified, theme });

  return new Response(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
