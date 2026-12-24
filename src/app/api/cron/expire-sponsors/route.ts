import { timingSafeEqual } from "node:crypto";
import sponsorsJson from "@/data/sponsors.json" with { type: "json" };
import { dispatchFulfillPaidOrder } from "@/lib/github-dispatch";
import { claimCronMarker, listOrders, updateOrder } from "@/lib/order-store";

export const runtime = "nodejs";
export const maxDuration = 60;

const FROM_ADDRESS = "FrameStack Team <contact@framestack.tools>";
const ADMIN_EMAIL = "contact@exgrowth.tech";
const STUCK_THRESHOLD_MS = 15 * 60 * 1000;
const EXPIRY_REMINDER_WINDOW_DAYS = 5;

interface SponsorRow {
  slot: string;
  name: string;
  url: string;
  tagline: string;
  start: string;
  end: string;
  contactEmail?: string;
}

function authorizedCron(request: Request): { ok: boolean; status: number } {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return { ok: false, status: 503 };
  }
  const auth = request.headers.get("authorization") || "";
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(auth, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, status: 401 };
  }
  return { ok: true, status: 200 };
}

async function sendEmail(payload: { to: string; subject: string; text: string; reply_to?: string }): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_ADDRESS,
        to: [payload.to],
        reply_to: payload.reply_to ?? "contact@framestack.tools",
        subject: payload.subject,
        text: payload.text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function daysUntil(isoDate: string, now: Date): number {
  const target = Date.parse(`${isoDate}T23:59:59Z`);
  if (Number.isNaN(target)) return Number.POSITIVE_INFINITY;
  return Math.ceil((target - now.getTime()) / (24 * 60 * 60 * 1000));
}

export async function GET(request: Request) {
  const auth = authorizedCron(request);
  if (!auth.ok) {
    return Response.json(
      { ok: false, error: auth.status === 503 ? "CRON_SECRET not configured" : "Unauthorized" },
      { status: auth.status },
    );
  }

  const now = new Date();
  const nowMs = now.getTime();
  const redispatched: string[] = [];
  const escalated: string[] = [];
  const expiryReminders: string[] = [];

  /* ---------- 1. Watchdog for orders stuck in `queued` > 15 min ---------- */
  const orders = await listOrders(200).catch(() => []);
  for (const order of orders) {
    if (order.status !== "queued") continue;
    const refTime = Date.parse(order.dispatchedAt || order.updatedAt || order.createdAt);
    if (Number.isNaN(refTime) || nowMs - refTime < STUCK_THRESHOLD_MS) continue;

    const attempts = order.dispatchAttempts ?? 1;
    if (attempts < 2) {
      const dispatchRes = await dispatchFulfillPaidOrder({
        orderId: order.orderId,
        sessionId: order.stripeSessionId || "watchdog-retry",
        sku: order.sku,
        livemode: Boolean(order.livemode),
        dryRun: !order.livemode,
        oto: Boolean(order.oto),
      });
      await updateOrder(order.orderId, {
        dispatchAttempts: attempts + 1,
        dispatchedAt: now.toISOString(),
        lastError: dispatchRes.ok ? null : `Watchdog retry failed: ${dispatchRes.reason ?? "unknown"}`,
      });
      redispatched.push(order.orderId);
    } else if (!order.alertedStuckAt) {
      await updateOrder(order.orderId, { alertedStuckAt: now.toISOString() });
      await sendEmail({
        to: ADMIN_EMAIL,
        subject: `[URGENT] Stuck FrameStack Order (${order.orderId}) > 15 min after retry`,
        text: [
          `Order ${order.orderId} has remained in status="queued" after ${attempts} GitHub Actions dispatch attempts.`,
          "",
          `SKU: ${order.sku}`,
          `Tool: ${order.toolName ?? "n/a"}`,
          `Website: ${order.website ?? "n/a"}`,
          `Buyer Email: ${order.email}`,
          `Stripe Session: ${order.stripeSessionId ?? "n/a"}`,
          `Last Dispatched At: ${order.dispatchedAt ?? "n/a"}`,
          `Last Error: ${order.lastError ?? "none recorded"}`,
          "",
          "Action: Check GitHub Actions workflow `fulfill-order.yml` logs and replay via workflow_dispatch if needed.",
        ].join("\n"),
      });
      escalated.push(order.orderId);
    }
  }

  /* ---------- 2. Sponsor 5-day expiry renewal reminder ---------- */
  const sponsors = sponsorsJson as unknown as SponsorRow[];
  for (const sponsor of sponsors) {
    if (!sponsor?.end || !sponsor?.name) continue;
    const remaining = daysUntil(sponsor.end, now);
    if (remaining < 0 || remaining > EXPIRY_REMINDER_WINDOW_DAYS) continue;

    const safeName = sponsor.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
    const markerKey = `sponsor-expiry-${safeName}-${sponsor.end}`;
    const claimed = await claimCronMarker(markerKey, {
      sponsor: sponsor.name,
      slot: sponsor.slot,
      end: sponsor.end,
      notifiedAt: now.toISOString(),
    });
    if (!claimed) continue;

    if (sponsor.contactEmail) {
      await sendEmail({
        to: sponsor.contactEmail,
        subject: `Your FrameStack Sponsor Slot (${sponsor.name}) expires in ${remaining} day(s)`,
        text: [
          `Hi ${sponsor.name} team,`,
          "",
          `Friendly heads-up: your FrameStack ${sponsor.slot} sponsor placement ends on ${sponsor.end} (${remaining} day(s) remaining).`,
          "",
          "We never auto-renew or charge your card automatically. If you'd like to extend for another 30 days (or lock in a 90-day Quarterly Pass and save), book directly at:",
          "  https://framestack.tools/sponsor",
          "",
          "Or just reply to this email and we'll reserve your slot.",
          "",
          "Best regards,",
          "FrameStack Team · ExGrowth LLC",
        ].join("\n"),
      });
    }

    await sendEmail({
      to: ADMIN_EMAIL,
      subject: `[Sponsor Expiring in ${remaining}d] ${sponsor.name} (${sponsor.slot} ends ${sponsor.end})`,
      text: [
        `Sponsor: ${sponsor.name}`,
        `Slot: ${sponsor.slot}`,
        `URL: ${sponsor.url}`,
        `Period: ${sponsor.start} -> ${sponsor.end} (${remaining} day(s) left)`,
        `Buyer Contact Email: ${sponsor.contactEmail ?? "not stored in sponsors.json — reach out manually"}`,
      ].join("\n"),
    });
    expiryReminders.push(`${sponsor.name}:${sponsor.end}`);
  }

  return Response.json(
    {
      ok: true,
      checkedOrders: orders.length,
      redispatched,
      escalated,
      expiryReminders,
      ranAt: now.toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
