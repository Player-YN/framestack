import { randomBytes } from "node:crypto";
import { revalidateTag } from "next/cache";
import { getDb, isDbConfigured } from "@/db/index";
import { savedStacks, type SavedStackStep } from "@/db/schema";
import { extractClientIp, hashIdentifier } from "@/lib/anti-spam";
import { getTool } from "@/lib/catalog";
import { encodeStackToken, validateStackSlugs } from "@/lib/stack-codec";
import { assertSameOrigin, isBotUserAgent } from "@/lib/url-safety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

function generateShortId(length = 8): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

function cleanString(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export async function POST(request: Request) {
  const origin = assertSameOrigin(request);
  if (!origin.ok) {
    return Response.json({ error: origin.reason, code: "FORBIDDEN_ORIGIN" }, { status: 403 });
  }
  if (isBotUserAgent(request.headers.get("user-agent"))) {
    return Response.json({ error: "Automated stack creation is not allowed." }, { status: 403 });
  }

  let body: {
    title?: unknown;
    notes?: unknown;
    description?: unknown;
    useCase?: unknown;
    locale?: unknown;
    slugs?: unknown;
    steps?: unknown;
    estimatedMonthlyUsd?: unknown;
    source?: unknown;
    forkedFrom?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const slugCheck = validateStackSlugs(body.slugs);
  if (!slugCheck.ok) {
    return Response.json({ error: slugCheck.error, code: "INVALID_SLUGS" }, { status: 400 });
  }

  const title = cleanString(body.title, 120) || "Custom AI Video Stack";
  const notes = cleanString(body.notes ?? body.description, 300);
  const useCase = cleanString(body.useCase, 60);
  const locale = cleanString(body.locale, 10) || "en";
  const source =
    body.source === "ai_recommender" || body.source === "fork" ? body.source : "user";
  const forkedFrom = cleanString(body.forkedFrom, 12) || null;
  const estimatedMonthlyUsd =
    typeof body.estimatedMonthlyUsd === "number" && Number.isFinite(body.estimatedMonthlyUsd)
      ? Math.max(0, Math.min(10000, Math.round(body.estimatedMonthlyUsd)))
      : null;

  const validatedSteps: SavedStackStep[] = Array.isArray(body.steps)
    ? body.steps
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === "object"))
        .map((s, idx) => {
          const slug = cleanString(s.slug, 80).toLowerCase();
          return {
            stage: cleanString(s.stage, 48) || `0${idx + 1} Step`,
            slug: slugCheck.slugs.includes(slug) ? slug : slugCheck.slugs[idx] ?? slugCheck.slugs[0],
            role: cleanString(s.role, 160) || getTool(slug)?.summary.slice(0, 120) || "",
            ...(typeof s.handoff === "string" && s.handoff.trim()
              ? { handoff: cleanString(s.handoff, 120) }
              : {}),
          };
        })
        .slice(0, 5)
    : slugCheck.slugs.map((slug, idx) => ({
        stage: `0${idx + 1} Step`,
        slug,
        role: getTool(slug)?.summary.slice(0, 120) ?? slug,
      }));

  if (isDbConfigured()) {
    try {
      const db = getDb();
      const shortId = generateShortId(8);
      const ip = extractClientIp(request.headers);
      const creatorHash = hashIdentifier("stack-creator", ip);

      await db.insert(savedStacks).values({
        shortId,
        title,
        description: notes || null,
        useCase: useCase || null,
        locale,
        toolSlugs: slugCheck.slugs,
        stepsJson: validatedSteps,
        estimatedMonthlyUsd,
        source,
        forkedFrom,
        creatorHash,
      });

      revalidateTag(`stack:${shortId}`, "max");
      const prefix = locale !== "en" ? `/${locale}` : "";
      return Response.json(
        {
          id: shortId,
          url: `${prefix}/stack/${shortId}`,
          storage: "neon",
          slugs: slugCheck.slugs,
          title,
        },
        { status: 201 },
      );
    } catch {
      // Fall through cleanly to deterministic stateless token so Share My Stack never fails
    }
  }

  const token = encodeStackToken({
    title,
    notes,
    useCase,
    locale,
    slugs: slugCheck.slugs,
    estimatedMonthlyUsd,
    source,
    forkedFrom,
  });
  const prefix = locale !== "en" ? `/${locale}` : "";

  return Response.json(
    {
      id: token,
      url: `${prefix}/stack/${token}`,
      storage: "stateless",
      slugs: slugCheck.slugs,
      title,
    },
    { status: 201 },
  );
}
