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
  stored: "file" | "webhook" | "file+webhook" | "mailto-fallback";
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

  if (!wroteFile && !wroteWebhook) {
    // On Vercel without SUBMISSIONS_WEBHOOK_URL, do NOT pretend durable persistence
    // into ephemeral /tmp. Return a transparent mailto-fallback state so the UI
    // gives the submitter a prefilled email + copyable payload directly.
    console.warn("[framestack] durable inbox unconfigured; returning mailto-fallback", {
      id: record.id,
      kind: record.kind,
    });
    return { id: record.id, stored: "mailto-fallback" };
  }

  const stored = wroteFile && wroteWebhook ? "file+webhook" : wroteWebhook ? "webhook" : "file";
  console.info("[framestack] submission stored", {
    id: record.id,
    kind: record.kind,
    tier: record.kind === "listing" ? record.tier : undefined,
    stored,
  });
  return { id: record.id, stored };
}
