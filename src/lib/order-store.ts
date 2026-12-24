import { createHash } from "node:crypto";
import { del, get, list, put } from "@vercel/blob";
import type { FulfillPlanId } from "./stripe-prices";

export type OrderStatus =
  | "pending_payment"
  | "missing_intake"
  | "queued"
  | "processing"
  | "delivered"
  | "needs_review"
  | "deploy_failed"
  | "refunded"
  | "expired";

export interface OrderRecord {
  orderId: string;
  status: OrderStatus;
  sku: FulfillPlanId;
  oto?: boolean;
  locale?: string;
  submissionId?: string | null;
  toolName?: string | null;
  website?: string | null;
  pricingUrl?: string | null;
  category?: string | null;
  targetHub?: string | null;
  email: string;
  mcpUrl?: string | null;
  demoUrl?: string | null;
  tagline?: string | null;
  promoCode?: string | null;
  stripeSessionId?: string | null;
  stripeEventId?: string | null;
  livemode?: boolean;
  amountTotal?: number | null;
  currency?: string | null;
  dispatchAttempts?: number;
  dispatchedAt?: string | null;
  alertedStuckAt?: string | null;
  publishedSlug?: string | null;
  publishedUrls?: string[];
  prUrl?: string | null;
  riskScore?: number | null;
  lastError?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProcessedEventRecord {
  eventId: string;
  type: string;
  orderId?: string | null;
  sessionId?: string | null;
  livemode: boolean;
  processedAt: string;
}

export type FreeSubmissionStatus =
  | "pending"
  | "badge_priority"
  | "pr_opened"
  | "published"
  | "rejected"
  | "upgraded";

export interface FreeSubmissionRecord {
  id: string;
  status: FreeSubmissionStatus;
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
  tier: string;
  orderId?: string | null;
  prUrl?: string | null;
  reviewNote?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterSubscriptionRecord {
  id: string;
  email: string;
  createdAt: string;
}

export type InboundEmailAction =
  | "logged"
  | "auto_replied"
  | "draft_approval"
  | "rate_limited"
  | "duplicate";

export interface InboundEmailRecord {
  hash: string;
  messageId: string;
  from: string;
  to: string;
  domain: string;
  subject: string;
  intent: string;
  confidence: number;
  autoSendSafe: boolean;
  action: InboundEmailAction;
  reason?: string;
  replySubject?: string;
  replyText?: string;
  receivedAt: string;
  processedAt: string;
}

export interface StorageBackend {
  kind: "blob" | "memory";
  readJson<T>(pathname: string): Promise<T | null>;
  writeJson(pathname: string, data: unknown, options?: { allowOverwrite?: boolean }): Promise<{ written: boolean; conflict?: boolean }>;
  listPathnames(prefix: string, limit?: number): Promise<string[]>;
  deletePath(pathname: string): Promise<void>;
}

const memoryMap = new Map<string, { body: string; uploadedAt: Date }>();
let resolvedBlobAccess: "private" | "public" | null = null;
let backendOverride: StorageBackend | null = null;

function desiredBlobAccess(): "private" | "public" {
  if (resolvedBlobAccess) return resolvedBlobAccess;
  const envVal = process.env.BLOB_ACCESS?.trim().toLowerCase();
  if (envVal === "public") return "public";
  return "private";
}

function isAccessMismatchError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /cannot use (private|public) access on a (public|private) store/i.test(msg);
}

function isAlreadyExistsError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const name = err instanceof Error ? err.name : "";
  return (
    name === "BlobPreconditionFailedError" ||
    /already exists|allowOverwrite|precondition failed|412/i.test(msg)
  );
}

function createMemoryBackend(store = memoryMap): StorageBackend {
  return {
    kind: "memory",
    async readJson<T>(pathname: string): Promise<T | null> {
      const entry = store.get(pathname);
      if (!entry) return null;
      return JSON.parse(entry.body) as T;
    },
    async writeJson(pathname: string, data: unknown, options?: { allowOverwrite?: boolean }) {
      const allowOverwrite = options?.allowOverwrite ?? true;
      if (!allowOverwrite && store.has(pathname)) {
        return { written: false, conflict: true };
      }
      store.set(pathname, { body: JSON.stringify(data, null, 2), uploadedAt: new Date() });
      return { written: true };
    },
    async listPathnames(prefix: string, limit = 500): Promise<string[]> {
      const out: string[] = [];
      for (const key of store.keys()) {
        if (key.startsWith(prefix)) {
          out.push(key);
          if (out.length >= limit) break;
        }
      }
      return out.sort();
    },
    async deletePath(pathname: string): Promise<void> {
      store.delete(pathname);
    },
  };
}

function createBlobBackend(token: string): StorageBackend {
  async function withAccessFallback<T>(fn: (access: "private" | "public") => Promise<T>): Promise<T> {
    const primary = desiredBlobAccess();
    try {
      const result = await fn(primary);
      resolvedBlobAccess = primary;
      return result;
    } catch (error) {
      if (!isAccessMismatchError(error)) throw error;
      const alternate = primary === "private" ? "public" : "private";
      const result = await fn(alternate);
      resolvedBlobAccess = alternate;
      return result;
    }
  }

  return {
    kind: "blob",
    async readJson<T>(pathname: string): Promise<T | null> {
      try {
        const res = await withAccessFallback((access) =>
          get(pathname, { access, useCache: false, token }),
        );
        if (!res || res.statusCode !== 200 || !res.stream) return null;
        const text = await new Response(res.stream).text();
        return JSON.parse(text) as T;
      } catch (error) {
        const name = error instanceof Error ? error.name : "";
        const msg = error instanceof Error ? error.message : String(error);
        if (name === "BlobNotFoundError" || /not found|404/i.test(msg)) return null;
        throw error;
      }
    },
    async writeJson(pathname: string, data: unknown, options?: { allowOverwrite?: boolean }) {
      const allowOverwrite = options?.allowOverwrite ?? true;
      const body = JSON.stringify(data, null, 2);
      try {
        await withAccessFallback((access) =>
          put(pathname, body, {
            access,
            addRandomSuffix: false,
            allowOverwrite,
            contentType: "application/json",
            token,
          }),
        );
        return { written: true };
      } catch (error) {
        if (!allowOverwrite && isAlreadyExistsError(error)) {
          return { written: false, conflict: true };
        }
        throw error;
      }
    },
    async listPathnames(prefix: string, limit = 500): Promise<string[]> {
      const paths: string[] = [];
      let cursor: string | undefined;
      do {
        const page = await list({
          prefix,
          limit: Math.min(limit - paths.length, 1000),
          cursor,
          token,
        });
        for (const blob of page.blobs) {
          paths.push(blob.pathname);
          if (paths.length >= limit) break;
        }
        cursor = page.hasMore ? page.cursor : undefined;
      } while (cursor && paths.length < limit);
      return paths;
    },
    async deletePath(pathname: string): Promise<void> {
      await del(pathname, { token });
    },
  };
}

export function isBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function getStorageBackend(): StorageBackend {
  if (backendOverride) return backendOverride;
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (token) return createBlobBackend(token);
  return createMemoryBackend();
}

/** Test hook: inject a custom backend or reset to default auto-detection. */
export function setStorageBackendForTests(backend: StorageBackend | null): void {
  backendOverride = backend;
}

/** Test hook: clears the in-memory fallback store. */
export function resetMemoryStore(): void {
  memoryMap.clear();
  resolvedBlobAccess = null;
}

/* ---------------- Orders (`orders/{orderId}.json`) ---------------- */

function safeKeySegment(id: string): string {
  const cleaned = id.trim().replace(/[^a-zA-Z0-9._-]/g, "");
  if (!cleaned || cleaned.includes("..")) {
    throw new Error(`Invalid storage key segment: ${id}`);
  }
  return cleaned;
}

export function orderPath(orderId: string): string {
  return `orders/${safeKeySegment(orderId)}.json`;
}

export async function saveOrder(order: OrderRecord): Promise<OrderRecord> {
  const now = new Date().toISOString();
  const next: OrderRecord = {
    ...order,
    createdAt: order.createdAt || now,
    updatedAt: now,
  };
  await getStorageBackend().writeJson(orderPath(next.orderId), next, { allowOverwrite: true });
  return next;
}

export async function getOrder(orderId: string): Promise<OrderRecord | null> {
  if (!orderId || !/^[a-zA-Z0-9._-]+$/.test(orderId)) return null;
  return getStorageBackend().readJson<OrderRecord>(orderPath(orderId));
}

export async function updateOrder(
  orderId: string,
  patch: Partial<Omit<OrderRecord, "orderId" | "createdAt">>,
): Promise<OrderRecord | null> {
  const existing = await getOrder(orderId);
  if (!existing) return null;
  return saveOrder({
    ...existing,
    ...patch,
    orderId: existing.orderId,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  });
}

export async function listOrders(limit = 200): Promise<OrderRecord[]> {
  const backend = getStorageBackend();
  const paths = await backend.listPathnames("orders/", limit);
  const items = await Promise.all(paths.map((p) => backend.readJson<OrderRecord>(p)));
  return items.filter((item): item is OrderRecord => item !== null);
}

/* ---------------- Atomic Event Idempotency (`events/{eventId}.json`) ---------------- */

export function eventPath(eventId: string): string {
  return `events/${safeKeySegment(eventId)}.json`;
}

export async function claimEventIdempotency(
  eventId: string,
  record: Omit<ProcessedEventRecord, "eventId" | "processedAt">,
): Promise<{ claimed: boolean; record: ProcessedEventRecord }> {
  const full: ProcessedEventRecord = {
    ...record,
    eventId,
    processedAt: new Date().toISOString(),
  };
  const result = await getStorageBackend().writeJson(eventPath(eventId), full, { allowOverwrite: false });
  return { claimed: result.written && !result.conflict, record: full };
}

export async function getProcessedEvent(eventId: string): Promise<ProcessedEventRecord | null> {
  if (!eventId || !/^[a-zA-Z0-9._-]+$/.test(eventId)) return null;
  return getStorageBackend().readJson<ProcessedEventRecord>(eventPath(eventId));
}

/* ---------------- Free Submissions (`submissions/free/{id}.json`) ---------------- */

export function freeSubmissionPath(id: string): string {
  return `submissions/free/${safeKeySegment(id)}.json`;
}

export async function saveFreeSubmission(record: FreeSubmissionRecord): Promise<FreeSubmissionRecord> {
  const now = new Date().toISOString();
  const next: FreeSubmissionRecord = {
    ...record,
    createdAt: record.createdAt || now,
    updatedAt: now,
  };
  await getStorageBackend().writeJson(freeSubmissionPath(next.id), next, { allowOverwrite: true });
  return next;
}

export async function getFreeSubmission(id: string): Promise<FreeSubmissionRecord | null> {
  if (!id || !/^[a-zA-Z0-9._-]+$/.test(id)) return null;
  return getStorageBackend().readJson<FreeSubmissionRecord>(freeSubmissionPath(id));
}

export async function updateFreeSubmission(
  id: string,
  patch: Partial<Omit<FreeSubmissionRecord, "id" | "createdAt">>,
): Promise<FreeSubmissionRecord | null> {
  const existing = await getFreeSubmission(id);
  if (!existing) return null;
  return saveFreeSubmission({
    ...existing,
    ...patch,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  });
}

export async function listFreeSubmissions(limit = 200): Promise<FreeSubmissionRecord[]> {
  const backend = getStorageBackend();
  const paths = await backend.listPathnames("submissions/free/", limit);
  const items = await Promise.all(paths.map((p) => backend.readJson<FreeSubmissionRecord>(p)));
  return items.filter((item): item is FreeSubmissionRecord => item !== null);
}

export async function saveNewsletterSubscription(record: NewsletterSubscriptionRecord): Promise<void> {
  await getStorageBackend().writeJson(`submissions/newsletter/${safeKeySegment(record.id)}.json`, record, {
    allowOverwrite: true,
  });
}

/* ---------------- Inbound Email Dedupe & Rate Limit (`inbound/{hash}.json`) ---------------- */

export function hashInboundKey(input: string): string {
  return createHash("sha256").update(input.trim().toLowerCase()).digest("hex").slice(0, 32);
}

export function inboundPath(hash: string): string {
  return `inbound/${safeKeySegment(hash)}.json`;
}

export async function claimInboundMessage(
  messageKey: string,
  initial: Omit<InboundEmailRecord, "hash" | "processedAt">,
): Promise<{ claimed: boolean; hash: string }> {
  const hash = hashInboundKey(messageKey);
  const record: InboundEmailRecord = {
    ...initial,
    hash,
    processedAt: new Date().toISOString(),
  };
  const res = await getStorageBackend().writeJson(inboundPath(hash), record, { allowOverwrite: false });
  return { claimed: res.written && !res.conflict, hash };
}

export async function saveInboundRecord(record: InboundEmailRecord): Promise<void> {
  await getStorageBackend().writeJson(inboundPath(record.hash), record, { allowOverwrite: true });
}

export async function getInboundRecord(hash: string): Promise<InboundEmailRecord | null> {
  return getStorageBackend().readJson<InboundEmailRecord>(inboundPath(hash));
}

interface SenderRateState {
  sender: string;
  repliedAt: string[];
}

const RATE_WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_AUTO_REPLIES_PER_24H = 2;

function senderRatePath(senderEmail: string): string {
  return `inbound-rate/${hashInboundKey(senderEmail.trim().toLowerCase())}.json`;
}

export async function checkSenderAutoReplyQuota(
  senderEmail: string,
  nowMs = Date.now(),
  maxPerDay = MAX_AUTO_REPLIES_PER_24H,
): Promise<{ allowed: boolean; recentCount: number; remaining: number }> {
  const state = await getStorageBackend().readJson<SenderRateState>(senderRatePath(senderEmail));
  const cutoff = nowMs - RATE_WINDOW_MS;
  const recent = (state?.repliedAt ?? []).filter((iso) => Date.parse(iso) >= cutoff);
  return {
    allowed: recent.length < maxPerDay,
    recentCount: recent.length,
    remaining: Math.max(0, maxPerDay - recent.length),
  };
}

export async function recordSenderAutoReply(senderEmail: string, nowMs = Date.now()): Promise<number> {
  const normalized = senderEmail.trim().toLowerCase();
  const path = senderRatePath(normalized);
  const state = await getStorageBackend().readJson<SenderRateState>(path);
  const cutoff = nowMs - RATE_WINDOW_MS;
  const recent = (state?.repliedAt ?? []).filter((iso) => Date.parse(iso) >= cutoff);
  recent.push(new Date(nowMs).toISOString());
  await getStorageBackend().writeJson(path, { sender: normalized, repliedAt: recent }, { allowOverwrite: true });
  return recent.length;
}

/* ---------------- Cron Markers (`cron/{key}.json`) ---------------- */

export async function claimCronMarker(key: string, payload: Record<string, unknown>): Promise<boolean> {
  const res = await getStorageBackend().writeJson(`cron/${safeKeySegment(key)}.json`, payload, {
    allowOverwrite: false,
  });
  return res.written && !res.conflict;
}
