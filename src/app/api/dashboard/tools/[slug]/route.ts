import { put } from "@vercel/blob";
import { revalidateTag } from "next/cache";
import { getDb } from "@/db/index";
import { toolOverrides } from "@/db/schema";
import { getTool } from "@/lib/catalog";
import {
  EDITORIAL_PROTECTED_FIELDS,
  FOUNDER_EDITABLE_FIELDS,
  getAuthenticatedFounder,
} from "@/lib/founder-auth";
import { isBlobConfigured } from "@/lib/order-store";
import { assertSafeFetchTarget, assertSameOrigin } from "@/lib/url-safety";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_DEMO_TYPES = new Set(["youtube", "vimeo", "mp4", "og-image"]);

function cleanOptionalText(val: unknown, maxLen: number): string | null | undefined {
  if (val === undefined) return undefined;
  if (val === null) return null;
  if (typeof val !== "string") return undefined;
  const cleaned = val
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : null;
}

/**
 * Founder Studio live profile editor (`<5s` publish to Edge CDN & Blob search delta).
 *
 * STRICT EDITORIAL FIREWALL:
 * Any attempt to modify evidence-verified capability claims (`controlSurface`, `exports`,
 * `autonomy`, `editOps`, `evidence`, `categories`, etc.) is rejected with `403 EDITORIAL_FIREWALL`.
 */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const origin = assertSameOrigin(request);
  if (!origin.ok) {
    return Response.json({ error: origin.reason, code: "FORBIDDEN_ORIGIN" }, { status: 403 });
  }

  const auth = await getAuthenticatedFounder(request);
  if (auth.status === "db_required") {
    return Response.json(
      {
        error: "Founder portal database is not connected.",
        code: "DB_REQUIRED",
        setupHint: "Connect Neon Postgres via `vercel install neon` and push Drizzle schema.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (auth.status === "unauthenticated") {
    return Response.json({ error: "Authentication required.", code: "UNAUTHORIZED" }, { status: 401 });
  }

  const { slug } = await context.params;
  const normalizedSlug = slug.trim().toLowerCase();
  const tool = getTool(normalizedSlug);
  if (!tool) {
    return Response.json({ error: "Tool not found.", code: "NOT_FOUND" }, { status: 404 });
  }

  if (!auth.founder.claimedSlugs.includes(tool.slug)) {
    return Response.json(
      { error: "You do not have a verified ownership claim for this tool.", code: "FORBIDDEN_TOOL" },
      { status: 403 },
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return Response.json({ error: "Body must be a JSON object." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // Enforce Editorial Firewall BEFORE writing anything
  const blockedFields = Object.keys(body).filter((k) => EDITORIAL_PROTECTED_FIELDS.has(k));
  if (blockedFields.length > 0) {
    return Response.json(
      {
        error: `Editorial Firewall: verified capability fields (${blockedFields.join(", ")}) cannot be edited directly. Submit official vendor doc URLs for editorial verification instead.`,
        code: "EDITORIAL_FIREWALL",
        blockedFields,
      },
      { status: 403 },
    );
  }

  const unknownFields = Object.keys(body).filter((k) => !FOUNDER_EDITABLE_FIELDS.has(k));
  if (unknownFields.length > 0) {
    return Response.json(
      { error: `Unknown or unsupported fields: ${unknownFields.join(", ")}`, code: "INVALID_FIELDS" },
      { status: 400 },
    );
  }

  // Validate SSRF-safe URLs (with DNS rebinding protection) for all URL fields
  const urlFields = ["demoUrl", "pricingUrl", "logoUrl"] as const;
  const validatedUrls: Partial<Record<(typeof urlFields)[number], string | null>> = {};
  for (const field of urlFields) {
    if (body[field] === undefined) continue;
    if (body[field] === null || body[field] === "") {
      validatedUrls[field] = null;
      continue;
    }
    const check = await assertSafeFetchTarget(body[field]);
    if (!check.ok) {
      return Response.json(
        { error: `Invalid ${field}: ${check.reason}`, code: check.code, field },
        { status: 400 },
      );
    }
    validatedUrls[field] = check.url;
  }

  let demoType: string | null | undefined;
  if (body.demoType !== undefined) {
    if (body.demoType === null || body.demoType === "") {
      demoType = null;
    } else if (typeof body.demoType === "string" && ALLOWED_DEMO_TYPES.has(body.demoType)) {
      demoType = body.demoType;
    } else {
      return Response.json(
        { error: "demoType must be one of: youtube, vimeo, mp4, og-image.", code: "INVALID_DEMO_TYPE" },
        { status: 400 },
      );
    }
  }

  const patchValues: Record<string, unknown> = {
    updatedByFounderId: auth.founder.founderId,
    updatedAt: new Date(),
  };

  const tagline = cleanOptionalText(body.tagline, 220);
  const taglineZh = cleanOptionalText(body.taglineZh, 220);
  const promoCode = cleanOptionalText(body.promoCode, 48);
  const promoText = cleanOptionalText(body.promoText, 140);

  if (tagline !== undefined) patchValues.tagline = tagline;
  if (taglineZh !== undefined) patchValues.taglineZh = taglineZh;
  if (promoCode !== undefined) patchValues.promoCode = promoCode;
  if (promoText !== undefined) patchValues.promoText = promoText;
  if (validatedUrls.demoUrl !== undefined) patchValues.demoUrl = validatedUrls.demoUrl;
  if (demoType !== undefined) patchValues.demoType = demoType;
  if (validatedUrls.pricingUrl !== undefined) patchValues.pricingUrl = validatedUrls.pricingUrl;
  if (validatedUrls.logoUrl !== undefined) patchValues.logoUrl = validatedUrls.logoUrl;
  if (body.officialResources !== undefined) {
    patchValues.officialResourcesJson = body.officialResources;
  }

  const db = getDb();
  const [saved] = await db
    .insert(toolOverrides)
    .values({
      slug: tool.slug,
      ...(tagline !== undefined ? { tagline } : {}),
      ...(taglineZh !== undefined ? { taglineZh } : {}),
      ...(validatedUrls.demoUrl !== undefined ? { demoUrl: validatedUrls.demoUrl } : {}),
      ...(demoType !== undefined ? { demoType } : {}),
      ...(validatedUrls.pricingUrl !== undefined ? { pricingUrl: validatedUrls.pricingUrl } : {}),
      ...(validatedUrls.logoUrl !== undefined ? { logoUrl: validatedUrls.logoUrl } : {}),
      ...(promoCode !== undefined ? { promoCode } : {}),
      ...(promoText !== undefined ? { promoText } : {}),
      ...(body.officialResources !== undefined ? { officialResourcesJson: body.officialResources } : {}),
      updatedByFounderId: auth.founder.founderId,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: toolOverrides.slug,
      set: patchValues,
    })
    .returning();

  // Publish compact `<3 KB` search overrides delta to public Vercel Blob CDN for instant `<5s` search freshness
  let deltaUrl: string | null = null;
  if (isBlobConfigured()) {
    try {
      const allOverrides = await db
        .select({
          slug: toolOverrides.slug,
          tagline: toolOverrides.tagline,
          taglineZh: toolOverrides.taglineZh,
          promoCode: toolOverrides.promoCode,
          promoText: toolOverrides.promoText,
        })
        .from(toolOverrides);

      const deltaMap: Record<
        string,
        { tagline?: string | null; taglineZh?: string | null; promoCode?: string | null; promoText?: string | null }
      > = {};
      for (const row of allOverrides) {
        if (row.tagline || row.taglineZh || row.promoCode || row.promoText) {
          deltaMap[row.slug] = {
            ...(row.tagline ? { tagline: row.tagline } : {}),
            ...(row.taglineZh ? { taglineZh: row.taglineZh } : {}),
            ...(row.promoCode ? { promoCode: row.promoCode } : {}),
            ...(row.promoText ? { promoText: row.promoText } : {}),
          };
        }
      }

      const blob = await put("search/overrides-delta.json", JSON.stringify(deltaMap), {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
      });
      deltaUrl = blob.url;
    } catch (error) {
      console.error("[framestack] failed updating search overrides delta blob", {
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  // Targeted on-demand Edge CDN cache invalidation (`<5s` live publish)
  revalidateTag(`tool:${tool.slug}`, "max");
  revalidateTag("catalog-overrides", "max");

  return Response.json(
    {
      ok: true,
      slug: tool.slug,
      override: saved,
      deltaUrl,
      revalidatedTags: [`tool:${tool.slug}`, "catalog-overrides"],
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
