import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

export type ListingTier = "free";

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
  stored: "file" | "webhook" | "email" | "file+webhook" | "mailto-fallback";
};

function inboxFile(): string {
  if (process.env.SUBMISSIONS_FILE) return process.env.SUBMISSIONS_FILE;
  return path.join(process.cwd(), "data", "inbox", "submissions.jsonl");
}

function isEphemeralServerless(): boolean {
  return Boolean(process.env.VERCEL && !process.env.SUBMISSIONS_FILE);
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
    ? `[FrameStack Submit] ${record.name} (${record.category})`
    : `[FrameStack Newsletter] ${record.email}`;
  const text = isListing
    ? [
        `Submission ID: ${record.id}`,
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

export async function saveInboxRecord(record: InboxRecord): Promise<InboxSave> {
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
  const wroteFile = await writeRecord(record);
  const sentEmail = !wroteFile && !wroteWebhook ? await sendInboxEmail(record) : false;

  if (!wroteFile && !wroteWebhook && !sentEmail) {
    // On Vercel without SUBMISSIONS_WEBHOOK_URL or RESEND_API_KEY, do NOT pretend durable persistence
    // into ephemeral /tmp. Return a transparent mailto-fallback state so the UI
    // gives the submitter a prefilled email + copyable payload directly.
    console.warn("[framestack] durable inbox unconfigured; returning mailto-fallback", {
      id: record.id,
      kind: record.kind,
    });
    return { id: record.id, stored: "mailto-fallback" };
  }

  const stored = wroteFile && wroteWebhook ? "file+webhook" : wroteWebhook ? "webhook" : sentEmail ? "email" : "file";
  console.info("[framestack] submission stored", {
    id: record.id,
    kind: record.kind,
    tier: record.kind === "listing" ? record.tier : undefined,
    stored,
  });
  return { id: record.id, stored };
}
