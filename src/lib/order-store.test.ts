import assert from "node:assert/strict";
import test from "node:test";
import {
  checkSenderAutoReplyQuota,
  claimCronMarker,
  claimEventIdempotency,
  claimInboundMessage,
  getFreeSubmission,
  getInboundRecord,
  getOrder,
  getProcessedEvent,
  getStorageBackend,
  listFreeSubmissions,
  listOrders,
  recordSenderAutoReply,
  resetMemoryStore,
  saveFreeSubmission,
  saveOrder,
  updateFreeSubmission,
  updateOrder,
} from "./order-store.ts";
import {
  isPrivateOrReservedIp,
  signFulfillToken,
  signHmacSha256,
  validateSafeHttpsUrl,
  verifyFulfillToken,
  verifyHmacSha256,
} from "./url-safety.ts";

test("in-memory fallback adapter runs CRUD for orders/{orderId}.json when BLOB_READ_WRITE_TOKEN is unset", async () => {
  const prevToken = process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  resetMemoryStore();

  try {
    assert.equal(getStorageBackend().kind, "memory");

    const created = await saveOrder({
      orderId: "ord_test_001",
      status: "pending_payment",
      sku: "launch-geo-pack",
      oto: true,
      locale: "en",
      toolName: "ClipAgent",
      website: "https://clipagent.example.com",
      category: "mcp-servers",
      email: "founder@clipagent.example.com",
      createdAt: "2026-12-24T00:00:00.000Z",
      updatedAt: "2026-12-24T00:00:00.000Z",
    });
    assert.equal(created.orderId, "ord_test_001");

    const fetched = await getOrder("ord_test_001");
    assert.equal(fetched?.status, "pending_payment");
    assert.equal(fetched?.sku, "launch-geo-pack");
    assert.equal(fetched?.oto, true);

    const updated = await updateOrder("ord_test_001", {
      status: "queued",
      stripeSessionId: "cs_test_123",
      dispatchAttempts: 1,
    });
    assert.equal(updated?.status, "queued");
    assert.equal(updated?.stripeSessionId, "cs_test_123");

    const all = await listOrders();
    assert.equal(all.length, 1);
    assert.equal(all[0].orderId, "ord_test_001");
  } finally {
    if (prevToken !== undefined) process.env.BLOB_READ_WRITE_TOKEN = prevToken;
    resetMemoryStore();
  }
});

test("atomic event idempotency claims events/{eventId}.json exactly once", async () => {
  const prevToken = process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  resetMemoryStore();

  try {
    const first = await claimEventIdempotency("evt_test_abc123", {
      type: "checkout.session.completed",
      orderId: "ord_test_001",
      sessionId: "cs_test_123",
      livemode: false,
    });
    assert.equal(first.claimed, true);

    const second = await claimEventIdempotency("evt_test_abc123", {
      type: "checkout.session.completed",
      orderId: "ord_test_001",
      sessionId: "cs_test_123",
      livemode: false,
    });
    assert.equal(second.claimed, false);

    const stored = await getProcessedEvent("evt_test_abc123");
    assert.equal(stored?.eventId, "evt_test_abc123");
    assert.equal(stored?.orderId, "ord_test_001");
  } finally {
    if (prevToken !== undefined) process.env.BLOB_READ_WRITE_TOKEN = prevToken;
    resetMemoryStore();
  }
});

test("free submission CRUD and status updates work cleanly", async () => {
  const prevToken = process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  resetMemoryStore();

  try {
    await saveFreeSubmission({
      id: "sub_free_001",
      status: "pending",
      name: "CutMCP",
      website: "https://cutmcp.example.com",
      category: "mcp-servers",
      pricingUrl: "https://cutmcp.example.com/pricing",
      demoUrl: null,
      controlSurface: ["mcp"],
      exports: ["mp4"],
      hosting: ["local-desktop"],
      pricingModel: "free-oss",
      freeTier: "yes",
      pitch: "Local FFmpeg MCP server for Claude Code video editing.",
      email: "dev@cutmcp.example.com",
      tier: "free",
      createdAt: "2026-12-24T00:00:00.000Z",
      updatedAt: "2026-12-24T00:00:00.000Z",
    });

    const loaded = await getFreeSubmission("sub_free_001");
    assert.equal(loaded?.name, "CutMCP");
    assert.equal(loaded?.status, "pending");

    await updateFreeSubmission("sub_free_001", { status: "badge_priority" });
    const list = await listFreeSubmissions();
    assert.equal(list.length, 1);
    assert.equal(list[0].status, "badge_priority");
  } finally {
    if (prevToken !== undefined) process.env.BLOB_READ_WRITE_TOKEN = prevToken;
    resetMemoryStore();
  }
});

test("inbound email deduplication, 24h sender auto-reply quota (max 2), and cron marker idempotency", async () => {
  const prevToken = process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  resetMemoryStore();

  try {
    const first = await claimInboundMessage("<msg-1@example.com>", {
      messageId: "<msg-1@example.com>",
      from: "alice@vendor.com",
      to: "contact@framestack.tools",
      domain: "framestack.tools",
      subject: "How do I submit?",
      intent: "submit_how",
      confidence: 0.95,
      autoSendSafe: true,
      action: "auto_replied",
      receivedAt: "2026-12-24T00:00:00.000Z",
    });
    assert.equal(first.claimed, true);

    const dupe = await claimInboundMessage("<msg-1@example.com>", {
      messageId: "<msg-1@example.com>",
      from: "alice@vendor.com",
      to: "contact@framestack.tools",
      domain: "framestack.tools",
      subject: "How do I submit?",
      intent: "submit_how",
      confidence: 0.95,
      autoSendSafe: true,
      action: "duplicate",
      receivedAt: "2026-12-24T00:00:00.000Z",
    });
    assert.equal(dupe.claimed, false);
    assert.equal((await getInboundRecord(first.hash))?.from, "alice@vendor.com");

    const now = Date.parse("2026-12-24T12:00:00.000Z");
    assert.equal((await checkSenderAutoReplyQuota("alice@vendor.com", now)).allowed, true);
    await recordSenderAutoReply("alice@vendor.com", now - 60_000);
    assert.equal((await checkSenderAutoReplyQuota("alice@vendor.com", now)).allowed, true);
    await recordSenderAutoReply("alice@vendor.com", now - 30_000);
    const blocked = await checkSenderAutoReplyQuota("alice@vendor.com", now);
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.recentCount, 2);

    // After 24h window expires, quota resets
    const tomorrow = now + 25 * 60 * 60 * 1000;
    assert.equal((await checkSenderAutoReplyQuota("alice@vendor.com", tomorrow)).allowed, true);

    assert.equal(await claimCronMarker("sponsor-expiry-demo-2026-12-29", { sent: true }), true);
    assert.equal(await claimCronMarker("sponsor-expiry-demo-2026-12-29", { sent: true }), false);
  } finally {
    if (prevToken !== undefined) process.env.BLOB_READ_WRITE_TOKEN = prevToken;
    resetMemoryStore();
  }
});

test("SSRF-safe URL validator and HMAC token/webhook signatures", () => {
  assert.equal(validateSafeHttpsUrl("https://framestack.tools/pricing"), "https://framestack.tools/pricing");
  assert.equal(validateSafeHttpsUrl("http://framestack.tools"), null);
  assert.equal(validateSafeHttpsUrl("https://localhost/admin"), null);
  assert.equal(validateSafeHttpsUrl("https://127.0.0.1/secret"), null);
  assert.equal(validateSafeHttpsUrl("https://169.254.169.254/latest/meta-data/"), null);
  assert.equal(validateSafeHttpsUrl("https://10.0.0.1/internal"), null);
  assert.equal(validateSafeHttpsUrl("https://user:pass@framestack.tools"), null);
  assert.equal(validateSafeHttpsUrl("https://metadata.google.internal"), null);
  assert.equal(validateSafeHttpsUrl("https://[::1]/"), null);

  assert.equal(isPrivateOrReservedIp("169.254.169.254"), true);
  assert.equal(isPrivateOrReservedIp("192.168.1.5"), true);
  assert.equal(isPrivateOrReservedIp("172.20.0.1"), true);
  assert.equal(isPrivateOrReservedIp("::ffff:127.0.0.1"), true);
  assert.equal(isPrivateOrReservedIp("8.8.8.8"), false);

  const secret = "test-signing-secret-123";
  const token = signFulfillToken("cs_test_999", "ord_abc", secret);
  assert.equal(verifyFulfillToken("cs_test_999", "ord_abc", token, secret), true);
  assert.equal(verifyFulfillToken("cs_test_999", "ord_wrong", token, secret), false);

  const payload = JSON.stringify({ hello: "world" });
  const sig = signHmacSha256(payload, secret);
  assert.equal(verifyHmacSha256(payload, `sha256=${sig}`, secret), true);
  assert.equal(verifyHmacSha256(payload, sig, secret), true);
  assert.equal(verifyHmacSha256(payload, "sha256=" + "0".repeat(64), secret), false);
});
