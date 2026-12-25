import assert from "node:assert/strict";
import test from "node:test";
import {
  DAY_MS,
  HOUR_MS,
  checkAndRecordRateLimit,
  createFormToken,
  extractClientIp,
  hashIdentifier,
  isHoneypotTripped,
  normalizeWebsiteHostname,
  verifyFormToken,
  verifyTurnstileIfConfigured,
} from "./anti-spam.ts";
import { saveInboxRecord } from "./inbox.ts";
import { getStorageBackend, resetMemoryStore, setStorageBackendForTests } from "./order-store.ts";

test("honeypot trips on non-empty input and stays clean on empty/whitespace", () => {
  assert.equal(isHoneypotTripped(""), false);
  assert.equal(isHoneypotTripped("   "), false);
  assert.equal(isHoneypotTripped(undefined), false);
  assert.equal(isHoneypotTripped(null), false);
  assert.equal(isHoneypotTripped("555-1234"), true);
});

test("HMAC form token enforces min dwell (3s), max age (24h), and signature integrity", () => {
  const t0 = 1_700_000_000_000;
  const secret = "unit-test-secret";
  const token = createFormToken(t0, secret);

  assert.deepEqual(verifyFormToken("", 3000, { nowMs: t0 + 5000, secret }), {
    ok: false,
    reason: "missing",
  });
  assert.deepEqual(verifyFormToken("bad-token", 3000, { nowMs: t0 + 5000, secret }), {
    ok: false,
    reason: "malformed",
  });

  const fast = verifyFormToken(token, 3000, { nowMs: t0 + 1500, secret });
  assert.equal(fast.ok, false);
  assert.equal(fast.reason, "too_fast");

  const valid = verifyFormToken(token, 3000, { nowMs: t0 + 3500, secret });
  assert.equal(valid.ok, true);

  const expired = verifyFormToken(token, 3000, { nowMs: t0 + DAY_MS + 1000, secret });
  assert.equal(expired.ok, false);
  assert.equal(expired.reason, "expired");

  const tampered = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;
  const badSig = verifyFormToken(tampered, 3000, { nowMs: t0 + 5000, secret });
  assert.equal(badSig.ok, false);
  assert.equal(badSig.reason, "invalid_signature");
});

test("extractClientIp and normalizeWebsiteHostname handle forwarded chains and www stripping", () => {
  const hdrs = new Headers({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" });
  assert.equal(extractClientIp(hdrs), "203.0.113.5");
  assert.equal(extractClientIp(new Headers({ "x-real-ip": "198.51.100.7" })), "198.51.100.7");
  assert.equal(extractClientIp(new Headers()), "unknown");

  assert.equal(normalizeWebsiteHostname("https://www.Example.COM/foo"), "example.com");
  assert.equal(normalizeWebsiteHostname("https://app.example.com"), "app.example.com");
  assert.equal(normalizeWebsiteHostname("not-a-url"), null);
  assert.equal(hashIdentifier("ip", "203.0.113.5").length, 32);
});

test("Blob-backed rate limiter caps free submits (2/IP/hr, 1/host/24h) and newsletter (3/IP/hr)", async () => {
  resetMemoryStore();
  const t0 = 1_700_000_000_000;

  // Free listing IP cap: max 2 per hour
  const r1 = await checkAndRecordRateLimit({
    bucket: "free-ip",
    identifier: "203.0.113.9",
    maxCount: 2,
    windowMs: HOUR_MS,
    nowMs: t0,
  });
  const r2 = await checkAndRecordRateLimit({
    bucket: "free-ip",
    identifier: "203.0.113.9",
    maxCount: 2,
    windowMs: HOUR_MS,
    nowMs: t0 + 60_000,
  });
  const r3 = await checkAndRecordRateLimit({
    bucket: "free-ip",
    identifier: "203.0.113.9",
    maxCount: 2,
    windowMs: HOUR_MS,
    nowMs: t0 + 120_000,
  });
  assert.equal(r1.allowed, true);
  assert.equal(r2.allowed, true);
  assert.equal(r3.allowed, false);

  // After window expires, allowed again
  const r4 = await checkAndRecordRateLimit({
    bucket: "free-ip",
    identifier: "203.0.113.9",
    maxCount: 2,
    windowMs: HOUR_MS,
    nowMs: t0 + HOUR_MS + 120_001,
  });
  assert.equal(r4.allowed, true);

  // Hostname cap: max 1 per 24h
  const h1 = await checkAndRecordRateLimit({
    bucket: "free-host",
    identifier: "spam-wrapper.example",
    maxCount: 1,
    windowMs: DAY_MS,
    nowMs: t0,
  });
  const h2 = await checkAndRecordRateLimit({
    bucket: "free-host",
    identifier: "spam-wrapper.example",
    maxCount: 1,
    windowMs: DAY_MS,
    nowMs: t0 + HOUR_MS,
  });
  assert.equal(h1.allowed, true);
  assert.equal(h2.allowed, false);

  // Newsletter cap: max 3 per IP per hour
  for (let i = 0; i < 3; i += 1) {
    const n = await checkAndRecordRateLimit({
      bucket: "newsletter-ip",
      identifier: "198.51.100.42",
      maxCount: 3,
      windowMs: HOUR_MS,
      nowMs: t0 + i * 1000,
    });
    assert.equal(n.allowed, true);
  }
  const n4 = await checkAndRecordRateLimit({
    bucket: "newsletter-ip",
    identifier: "198.51.100.42",
    maxCount: 3,
    windowMs: HOUR_MS,
    nowMs: t0 + 5000,
  });
  assert.equal(n4.allowed, false);
  resetMemoryStore();
});

test("Turnstile verification is a graceful no-op when unconfigured and enforces when configured", async () => {
  const skipped = await verifyTurnstileIfConfigured("", "203.0.113.5", { env: {} });
  assert.equal(skipped.ok, true);
  assert.equal(skipped.skipped, true);

  const missingToken = await verifyTurnstileIfConfigured("", "203.0.113.5", {
    env: { TURNSTILE_SECRET_KEY: "ts_secret_123" },
  });
  assert.equal(missingToken.ok, false);

  const passed = await verifyTurnstileIfConfigured("valid-token", "203.0.113.5", {
    env: { TURNSTILE_SECRET_KEY: "ts_secret_123" },
    fetchImpl: (async () =>
      new Response(JSON.stringify({ success: true }), { status: 200 })
    ) as unknown as typeof fetch,
  });
  assert.equal(passed.ok, true);

  const failed = await verifyTurnstileIfConfigured("bad-token", "203.0.113.5", {
    env: { TURNSTILE_SECRET_KEY: "ts_secret_123" },
    fetchImpl: (async () =>
      new Response(JSON.stringify({ success: false, "error-codes": ["invalid-input-response"] }), { status: 200 })
    ) as unknown as typeof fetch,
  });
  assert.equal(failed.ok, false);
});

test("Resend quota shield sends 0 emails for free listings and newsletter when Blob succeeds", async () => {
  resetMemoryStore();
  const prevBlobToken = process.env.BLOB_READ_WRITE_TOKEN;
  const prevResendKey = process.env.RESEND_API_KEY;
  const prevWebhook = process.env.SUBMISSIONS_WEBHOOK_URL;
  const prevFetch = globalThis.fetch;

  // Capture memory backend before setting BLOB_READ_WRITE_TOKEN so Blob writes go to memory
  delete process.env.BLOB_READ_WRITE_TOKEN;
  const memBackend = getStorageBackend();
  setStorageBackendForTests(memBackend);
  process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_test_quota_shield";
  process.env.RESEND_API_KEY = "re_test_should_never_be_called";
  delete process.env.SUBMISSIONS_WEBHOOK_URL;

  const fetchCalls: string[] = [];
  globalThis.fetch = (async (url: string | URL) => {
    fetchCalls.push(String(url));
    return new Response(JSON.stringify({ id: "unexpected" }), { status: 200 });
  }) as typeof fetch;

  try {
    const freeRes = await saveInboxRecord({
      id: "sub_free_quota_1",
      kind: "listing",
      createdAt: new Date().toISOString(),
      name: "QuotaTest Tool",
      website: "https://quotatest.example",
      category: "mcp-servers",
      pricingUrl: null,
      demoUrl: null,
      controlSurface: ["mcp"],
      exports: ["mp4"],
      hosting: ["cloud"],
      pricingModel: "freemium",
      freeTier: "yes",
      pitch: "An MCP server for programmatic video timelines.",
      email: "founder@quotatest.example",
      tier: "free",
    });
    assert.equal(freeRes.stored, "blob");

    const newsRes = await saveInboxRecord({
      id: "news_quota_1",
      kind: "newsletter",
      createdAt: new Date().toISOString(),
      email: "reader@quotatest.example",
    });
    assert.equal(newsRes.stored, "blob");

    assert.equal(fetchCalls.length, 0, `Expected 0 Resend calls, got: ${fetchCalls.join(", ")}`);
  } finally {
    globalThis.fetch = prevFetch;
    setStorageBackendForTests(null);
    resetMemoryStore();
    if (prevBlobToken === undefined) delete process.env.BLOB_READ_WRITE_TOKEN;
    else process.env.BLOB_READ_WRITE_TOKEN = prevBlobToken;
    if (prevResendKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = prevResendKey;
    if (prevWebhook === undefined) delete process.env.SUBMISSIONS_WEBHOOK_URL;
    else process.env.SUBMISSIONS_WEBHOOK_URL = prevWebhook;
  }
});
