import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import {
  isBlobConfigured,
  saveFreeSubmission,
  saveNewsletterSubscription,
} from "@/lib/order-store";

export type ListingTier = string;

export type InboxRecord =
  | {
      id: string;
      kind: "listing";
      createdAt: string;
      name: string;
      website: string;
      category: string;
      pricingUrl: string | null;
      demoUrl: string | null;
      controlSurface: string[];
      exports: string[];
      hosting: string[];
      pricingModel: string;
      freeTier: string;
      pitch: string;
      email: string;
      tier: ListingTier;
    }
  | {
      id: string;
      kind: "newsletter";
      createdAt: string;
      email: string;
    };

export type InboxSave = {
  id: string;
  stored: "blob" | "file" | "webhook" | "email" | "file+webhook" | "mailto-fallback";
};

function inboxFile(): string {
  if (process.env.SUBMISSIONS_FILE) return process.env.SUBMISSIONS_FILE;
  return path.join(process.cwd(), "data", "inbox", "submissions.jsonl");
}

function isEphemeralServerless(): boolean {
  return Boolean(process.env.VERCEL && !process.env.SUBMISSIONS_FILE);
}

async function writeBlobRecord(record: InboxRecord): Promise<boolean> {
  if (!isBlobConfigured()) return false;
  try {
    if (record.kind === "listing") {
      await saveFreeSubmission({
        id: record.id,
        status: record.tier === "free" ? "pending" : "upgraded",
        name: record.name,
        website: record.website,
        category: record.category,
        pricingUrl: record.pricingUrl,
        demoUrl: record.demoUrl,
        controlSurface: record.controlSurface,
        exports: record.exports,
        hosting: record.hosting,
        pricingModel: record.pricingModel,
        freeTier: record.freeTier,
        pitch: record.pitch,
        email: record.email,
        tier: record.tier,
        createdAt: record.createdAt,
        updatedAt: record.createdAt,
      });
    } else {
      await saveNewsletterSubscription({
        id: record.id,
        email: record.email,
        createdAt: record.createdAt,
      });
    }
    return true;
  } catch (error) {
    console.error("[framestack] blob inbox write failed", {
      id: record.id,
      kind: record.kind,
      message: error instanceof Error ? error.message : "unknown",
    });
    return false;
  }
}

async function writeRecord(record: InboxRecord): Promise<boolean> {
  if (isEphemeralServerless()) return false;
  const file = inboxFile();
  try {
    await mkdir(path.dirname(file), { recursive: true });
    await appendFile(file, `${JSON.stringify(record)}\n`, "utf8");
    return true;
  } catch (error) {
    console.error("[framestack] inbox file write failed", {
      id: record.id,
      kind: record.kind,
      message: error instanceof Error ? error.message : "unknown",
    });
    return false;
  }
}

async function postWebhook(record: InboxRecord): Promise<boolean> {
  const url = process.env.SUBMISSIONS_WEBHOOK_URL;
  if (!url) return false;
  const headers: Record<string, string> = { "content-type": "application/json" };
  const token = process.env.SUBMISSIONS_WEBHOOK_TOKEN;
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(record),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Webhook responded ${response.status}`);
  return true;
}

async function sendInboxEmail(record: InboxRecord): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;
  const isListing = record.kind === "listing";
  const subject = isListing
    ? `[FrameStack Submit${record.tier !== "free" ? ` · ${record.tier}` : ""}] ${record.name} (${record.category})`
    : `[FrameStack Newsletter] ${record.email}`;
  const text = isListing
    ? [
        `Submission ID: ${record.id}`,
        `Tier: ${record.tier}`,
        `Submitted at: ${record.createdAt}`,
        `Tool: ${record.name}`,
        `Website: ${record.website}`,
        `Hub: ${record.category}`,
        `Contact email: ${record.email}`,
        record.pricingUrl ? `Pricing URL: ${record.pricingUrl}` : null,
        record.demoUrl ? `Demo URL: ${record.demoUrl}` : null,
        record.controlSurface.length ? `Control surface: ${record.controlSurface.join(", ")}` : null,
        record.exports.length ? `Exports: ${record.exports.join(", ")}` : null,
        record.hosting.length ? `Hosting: ${record.hosting.join(", ")}` : null,
        record.pricingModel ? `Pricing model: ${record.pricingModel}` : null,
        `Free tier: ${record.freeTier}`,
        "",
        `Pitch:\n${record.pitch}`,
      ]
        .filter((line): line is string => line !== null)
        .join("\n")
    : [`Newsletter ID: ${record.id}`, `Subscribed at: ${record.createdAt}`, `Email: ${record.email}`].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "FrameStack Team <contact@framestack.tools>",
        to: ["contact@framestack.tools"],
        reply_to: record.email,
        subject,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok;
  } catch (error) {
    console.error("[framestack] resend inbox dispatch failed", {
      id: record.id,
      kind: record.kind,
      message: error instanceof Error ? error.message : "unknown",
    });
    return false;
  }
}

async function sendSubmitterAckEmail(record: Extract<InboxRecord, { kind: "listing" }>): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return;
  const fastTrackHref = `https://framestack.tools/sponsor?sub=${encodeURIComponent(record.id)}#fast-track`;
  const text = [
    `Hi ${record.name} team,`,
    "",
    `We received your submission for ${record.name} (${record.website}) on FrameStack (Submission ID: ${record.id}).`,
    "",
    "What happens next — Free Queue vs. Instant Launch & GEO Pack ($49):",
    "1) Free Editorial Queue (monthly batches, no guaranteed ETA): Submissions are screened against our 3-point rubric:",
    "   • Verifiable agent/programmatic interface (MCP, API, CLI, SDK, Skill, NLE plugin) or dedicated editor with documented capabilities & exports",
    "   • Public, login-free docs and pricing page (or open-source license) supporting >= 3 primary-source checks",
    "   • Approved free listings receive a standard English card with rel=\"nofollow ugc\".",
    "   Tip: Adding an optional Listed on FrameStack badge (https://framestack.tools/badge) moves eligible free listings to the daily/weekly fast-lane review queue.",
    "",
    "2) Launching now or want <5 min automated verification + permanent dofollow SEO? Launch & GEO Pack ($49 one-time, zero auto-renew):",
    "   • Automated verification & live publish in <5 min (or 48h manual editorial SLA; 100% refund if ineligible)",
    "   • Permanent dofollow backlink (rel=\"noopener\"), Ad-Free profile, bilingual EN + ZH rich card, MCP/CLI setup block, A vs B inclusion, framestack-mcp sync & instant IndexNow ping",
    `   • One-click upgrade (prefilled with your submission): ${fastTrackHref}`,
    "",
    "3) Want homepage top-of-funnel visibility? Check our Featured Sponsor Slot (max 2 site-wide):",
    "   • https://framestack.tools/sponsor#featured",
    "",
    "Best regards,",
    "FrameStack Editorial Team",
    "https://framestack.tools",
  ].join("\n");

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "FrameStack Team <contact@framestack.tools>",
        to: [record.email],
        reply_to: "contact@framestack.tools",
        subject: `Received: ${record.name} — FrameStack Free Queue vs. Instant Launch Pack ($49)`,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    console.warn("[framestack] submitter ack email failed", {
      id: record.id,
      message: error instanceof Error ? error.message : "unknown",
    });
  }
}

export async function saveInboxRecord(record: InboxRecord): Promise<InboxSave> {
  const wroteBlob = await writeBlobRecord(record);

  let wroteWebhook = false;
  if (process.env.SUBMISSIONS_WEBHOOK_URL) {
    try {
      wroteWebhook = await postWebhook(record);
    } catch (error) {
      console.error("[framestack] webhook failed", {
        id: record.id,
        kind: record.kind,
        message: error instanceof Error ? error.message : "unknown",
      });
    }
  }

  const wroteFile = !wroteBlob ? await writeRecord(record) : false;

  // Resend 100/day Free Quota Shield:
  // When durable storage (Vercel Blob / file / webhook) succeeded, NEVER spend Resend emails
  // on free submissions or newsletter signups — reserve 100% of Resend quota for paying Stripe buyers.
  const hasDurableStorage = wroteBlob || wroteFile || wroteWebhook;
  const shouldFallbackToEmail = !hasDurableStorage && (record.kind === "newsletter" || record.tier === "free");
  const sentEmail = shouldFallbackToEmail ? await sendInboxEmail(record) : false;

  // Never send submitter ack emails via Resend for free tier when Blob stored cleanly (0 emails spent).
  if (!wroteBlob && sentEmail && record.kind === "listing" && record.tier !== "free") {
    await sendSubmitterAckEmail(record);
  }

  if (!wroteBlob && !wroteFile && !wroteWebhook && !sentEmail) {
    console.warn("[framestack] durable inbox unconfigured; returning mailto-fallback", {
      id: record.id,
      kind: record.kind,
    });
    return { id: record.id, stored: "mailto-fallback" };
  }

  const stored = wroteBlob
    ? "blob"
    : wroteFile && wroteWebhook
      ? "file+webhook"
      : wroteWebhook
        ? "webhook"
        : sentEmail
          ? "email"
          : "file";
  console.info("[framestack] submission stored", {
    id: record.id,
    kind: record.kind,
    tier: record.kind === "listing" ? record.tier : undefined,
    stored,
  });
  return { id: record.id, stored };
}
