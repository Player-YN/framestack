import { tools } from "@/lib/catalog";
import { dispatchUpdateToolPr } from "@/lib/github-dispatch";
import {
  checkSenderAutoReplyQuota,
  claimInboundMessage,
  recordSenderAutoReply,
  saveInboundRecord,
} from "@/lib/order-store";
import { extractHost, verifyHmacSha256 } from "@/lib/url-safety";

export const runtime = "nodejs";
export const maxDuration = 60;

const ADMIN_EMAIL = "contact@exgrowth.tech";
const GEMINI_MODEL = "gemini-2.5-flash";

interface BrandProfile {
  domain: string;
  displayName: string;
  fromAddress: string;
  knowledge: string;
}

const BRAND_PROFILES: Record<string, BrandProfile> = {
  "framestack.tools": {
    domain: "framestack.tools",
    displayName: "FrameStack Team",
    fromAddress: "FrameStack Team <contact@framestack.tools>",
    knowledge: [
      "Site: FrameStack (https://framestack.tools) — evidence-verified directory of AI video editing tools, MCP servers, APIs, CLI workflows, and agent skills.",
      "Submit a tool: https://framestack.tools/submit (Free editorial queue with rel='nofollow ugc', monthly batches; adding the optional badge at https://framestack.tools/badge moves eligible free submissions to the weekly/daily fast lane).",
      "Paid tiers (all one-time, zero auto-renew): Instant Skip-Queue ($9 — <5 min automated publish + 1 permanent dofollow link + IndexNow ping), Express Dofollow & Ad-Free ($29, or $19 claim/OTO), Launch & GEO Pack ($49 — <5 min automated publish, permanent dofollow, multilingual rich card, framestack-mcp sync, IndexNow ping), Category Sponsor ($89/30d), Featured Sponsor ($199/30d, max 2 site-wide), Launch Surge Bundle ($299), Quarterly Pass ($499/90d), Agency 5-Pack ($179), Pro Dataset ($49) / Annual ($129).",
      "Sponsor & pricing details: https://framestack.tools/sponsor and https://framestack.tools/data.",
      "Refund policy: https://framestack.tools/terms#review-policy (100% refund if ineligible or SLA missed; NEVER promise or issue a refund automatically — escalate to human).",
    ].join("\n"),
  },
  "timezonelines.com": {
    domain: "timezonelines.com",
    displayName: "TimeZoneLines Team",
    fromAddress: "TimeZoneLines Team <contact@timezonelines.com>",
    knowledge: [
      "Site: TimeZoneLines (https://timezonelines.com) — visual world time zone converter, DST boundary reference, and market hours guide.",
      "Sponsor / partner inquiries: https://timezonelines.com/sponsor.",
      "Editorial note: /about references are strictly limited to niche statutory/UTC math helpers, not general world clock directories.",
    ].join("\n"),
  },
  "outboundmcp.com": {
    domain: "outboundmcp.com",
    displayName: "OutboundMCP Team",
    fromAddress: "OutboundMCP Team <contact@outboundmcp.com>",
    knowledge: [
      "Site: OutboundMCP (https://outboundmcp.com) — MCP tools & outbound sales/growth agent workflows directory.",
      "Contact: contact@outboundmcp.com.",
    ].join("\n"),
  },
  "linkdesk.tools": {
    domain: "linkdesk.tools",
    displayName: "LinkDesk Team",
    fromAddress: "LinkDesk Team <contact@linkdesk.tools>",
    knowledge: [
      "Site: LinkDesk (https://linkdesk.tools) — lightweight link management and creator utility workspace.",
      "Contact: contact@linkdesk.tools.",
    ].join("\n"),
  },
  "animationlovestory.store": {
    domain: "animationlovestory.store",
    displayName: "Animation Love Story Support",
    fromAddress: "Animation Love Story <contact@animationlovestory.store>",
    knowledge: [
      "Site: Animation Love Story (https://animationlovestory.store) — custom animated story products.",
      "Order/refund/shipping inquiries MUST always go to human approval.",
    ].join("\n"),
  },
  "browserkitten.com": {
    domain: "browserkitten.com",
    displayName: "BrowserKitten Team",
    fromAddress: "BrowserKitten Team <contact@browserkitten.com>",
    knowledge: [
      "Site: BrowserKitten (https://browserkitten.com) — browser agent & automation workspace.",
      "Support & account issues go to human review.",
    ].join("\n"),
  },
};

const FALLBACK_BRAND: BrandProfile = {
  domain: "exgrowth.tech",
  displayName: "ExGrowth Team",
  fromAddress: "ExGrowth Team <contact@exgrowth.tech>",
  knowledge: "Company: ExGrowth LLC (https://exgrowth.tech), operator of FrameStack, TimeZoneLines, OutboundMCP, LinkDesk, and BrowserKitten.",
};

const OWN_DOMAINS = new Set([
  "framestack.tools",
  "timezonelines.com",
  "outboundmcp.com",
  "linkdesk.tools",
  "animationlovestory.store",
  "browserkitten.com",
  "exgrowth.tech",
]);

const AUTO_REPLY_SAFE_INTENTS = new Set(["faq", "submit_how", "sponsor_rates", "badge_help"]);
const LOG_ONLY_INTENTS = new Set(["spam", "bounce", "newsletter"]);
const SENSITIVE_PATTERN =
  /\b(refund|chargeback|dispute|lawyer|attorney|legal|subpoena|dmca|takedown|gdpr|ccpa|lawsuit|invoice|w-?9|tax\s+id|vat|fraud|scam|cancel\s+my\s+order)\b/i;

function verifiedResendDomains(): Set<string> {
  const raw = process.env.RESEND_VERIFIED_DOMAINS?.trim() || "framestack.tools";
  return new Set(
    raw
      .split(",")
      .map((d) => d.trim().toLowerCase())
      .filter(Boolean),
  );
}

function extractEmailAddress(raw: string): string {
  const match = raw.match(/<([^>]+)>/);
  return (match ? match[1] : raw).trim().toLowerCase();
}

function domainOfEmail(email: string): string {
  const idx = email.lastIndexOf("@");
  return idx >= 0 ? email.slice(idx + 1).trim().toLowerCase() : "";
}

function resolveBrand(toRaw: string): BrandProfile {
  const toEmail = extractEmailAddress(toRaw);
  const domain = domainOfEmail(toEmail);
  return BRAND_PROFILES[domain] ?? FALLBACK_BRAND;
}

function isAutomatedSender(fromEmail: string): boolean {
  const local = fromEmail.split("@")[0] ?? "";
  const domain = domainOfEmail(fromEmail);
  if (OWN_DOMAINS.has(domain)) return true;
  return /^(no-?reply|donotreply|mailer-daemon|postmaster|bounces?|notifications?|dmarc|rua|ruf)/i.test(local);
}

interface TriageResult {
  intent: string;
  confidence: number;
  autoSendSafe: boolean;
  reason: string;
  replySubject: string;
  replyText: string;
}

async function triageWithGemini(input: {
  brand: BrandProfile;
  from: string;
  subject: string;
  text: string;
}): Promise<TriageResult | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const prompt = [
    `You are the inbound support triage classifier for ${input.brand.domain} (operated by ExGrowth LLC).`,
    "Classify the inbound email strictly into one intent and draft a concise, helpful, honest reply.",
    "NEVER invent pricing, NEVER promise refunds or discounts, and set autoSendSafe=false for ANY refund, dispute, legal, custom invoice, partnership negotiation, ambiguous, or account-specific request.",
    "Only set autoSendSafe=true when intent is one of: faq, submit_how, sponsor_rates, badge_help AND the question can be answered 100% accurately from the Brand Knowledge below.",
    "",
    "Brand Knowledge:",
    input.brand.knowledge,
    "",
    `From: ${input.from}`,
    `Subject: ${input.subject}`,
    "Body:",
    input.text.slice(0, 4000),
  ].join("\n");

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            required: ["intent", "confidence", "autoSendSafe", "reason", "replySubject", "replyText"],
            properties: {
              intent: {
                type: "STRING",
                enum: [
                  "spam",
                  "bounce",
                  "newsletter",
                  "faq",
                  "submit_how",
                  "sponsor_rates",
                  "badge_help",
                  "listing_update",
                  "refund",
                  "dispute",
                  "legal",
                  "custom_invoice",
                  "other",
                ],
              },
              confidence: { type: "NUMBER" },
              autoSendSafe: { type: "BOOLEAN" },
              reason: { type: "STRING" },
              replySubject: { type: "STRING" },
              replyText: { type: "STRING" },
            },
          },
        },
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    const parsed = JSON.parse(rawText) as Partial<TriageResult>;
    return {
      intent: typeof parsed.intent === "string" ? parsed.intent : "other",
      confidence: typeof parsed.confidence === "number" ? Math.max(0, Math.min(1, parsed.confidence)) : 0,
      autoSendSafe: Boolean(parsed.autoSendSafe),
      reason: typeof parsed.reason === "string" ? parsed.reason.slice(0, 300) : "",
      replySubject: typeof parsed.replySubject === "string" ? parsed.replySubject.slice(0, 200) : `Re: ${input.subject}`,
      replyText: typeof parsed.replyText === "string" ? parsed.replyText.slice(0, 3000) : "",
    };
  } catch (error) {
    console.error("[framestack] inbound gemini triage failed", {
      message: error instanceof Error ? error.message : "unknown",
    });
    return null;
  }
}

async function sendResend(payload: {
  from: string;
  to: string[];
  bcc?: string[];
  reply_to?: string;
  subject: string;
  text: string;
  headers?: Record<string, string>;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const webhookSecret = process.env.INBOUND_EMAIL_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return Response.json(
      { ok: false, error: "INBOUND_EMAIL_WEBHOOK_SECRET not configured" },
      { status: 503 },
    );
  }

  const rawBody = await request.text();
  const sigHeader = request.headers.get("x-exgrowth-signature");
  if (!verifyHmacSha256(rawBody, sigHeader, webhookSecret)) {
    return Response.json({ ok: false, error: "Invalid X-ExGrowth-Signature" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return Response.json({ ok: false, error: "Invalid JSON payload" }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const fromRaw = String(body.from ?? "").trim();
  const toRaw = String(body.to ?? "").trim();
  const subject = String(body.subject ?? "(no subject)").trim().slice(0, 240);
  const text = String(body.text ?? "").trim().slice(0, 12000);
  const messageId = String(body.messageId ?? "").trim().slice(0, 300);
  const inReplyTo = String(body.inReplyTo ?? "").trim().slice(0, 300);
  const references = String(body.references ?? "").trim().slice(0, 600);
  const receivedAt = String(body.receivedAt ?? new Date().toISOString());

  const fromEmail = extractEmailAddress(fromRaw);
  const brand = resolveBrand(toRaw);

  if (!fromEmail || isAutomatedSender(fromEmail)) {
    return Response.json({ ok: true, action: "logged", reason: "automated_or_own_sender" });
  }

  const dedupeKey = messageId || `${fromEmail}|${brand.domain}|${subject}|${receivedAt.slice(0, 13)}`;
  const claimed = await claimInboundMessage(dedupeKey, {
    messageId: messageId || dedupeKey,
    from: fromEmail,
    to: extractEmailAddress(toRaw),
    domain: brand.domain,
    subject,
    intent: "pending",
    confidence: 0,
    autoSendSafe: false,
    action: "logged",
    receivedAt,
  });

  if (!claimed.claimed) {
    return Response.json({ ok: true, action: "duplicate", hash: claimed.hash });
  }

  const triage = (await triageWithGemini({ brand, from: fromEmail, subject, text })) ?? {
    intent: "other",
    confidence: 0,
    autoSendSafe: false,
    reason: "Gemini unavailable — escalated to human review",
    replySubject: subject.toLowerCase().startsWith("re:") ? subject : `Re: ${subject}`,
    replyText: "",
  };

  const hasSensitiveKeywords = SENSITIVE_PATTERN.test(`${subject}\n${text}`);
  const verifiedDomains = verifiedResendDomains();
  const domainVerified = verifiedDomains.has(brand.domain);

  /* ---------- 1. Spam / Bounce / Newsletter -> Log Only ---------- */
  if (LOG_ONLY_INTENTS.has(triage.intent)) {
    await saveInboundRecord({
      hash: claimed.hash,
      messageId: messageId || dedupeKey,
      from: fromEmail,
      to: extractEmailAddress(toRaw),
      domain: brand.domain,
      subject,
      intent: triage.intent,
      confidence: triage.confidence,
      autoSendSafe: false,
      action: "logged",
      reason: triage.reason,
      receivedAt,
      processedAt: new Date().toISOString(),
    });
    return Response.json({ ok: true, action: "logged", intent: triage.intent, hash: claimed.hash });
  }

  /* ---------- 2. Verified vendor listing_update -> dispatch update PR + human approval ---------- */
  let dispatchedUpdateSlug: string | null = null;
  if (triage.intent === "listing_update" && brand.domain === "framestack.tools") {
    const senderDomain = domainOfEmail(fromEmail);
    const matchedTool = tools.find((t) => extractHost(t.url) === senderDomain);
    if (matchedTool) {
      await dispatchUpdateToolPr({
        slug: matchedTool.slug,
        senderEmail: fromEmail,
        subject,
        inboundHash: claimed.hash,
      });
      dispatchedUpdateSlug = matchedTool.slug;
    }
  }

  /* ---------- 3. Safe FAQ / Submit / Sponsor Rates / Badge Help Auto-Reply ---------- */
  const eligibleForAutoReply =
    AUTO_REPLY_SAFE_INTENTS.has(triage.intent) &&
    triage.confidence >= 0.9 &&
    triage.autoSendSafe &&
    !hasSensitiveKeywords &&
    Boolean(triage.replyText.trim());

  if (eligibleForAutoReply) {
    const quota = await checkSenderAutoReplyQuota(fromEmail);
    if (!quota.allowed) {
      await saveInboundRecord({
        hash: claimed.hash,
        messageId: messageId || dedupeKey,
        from: fromEmail,
        to: extractEmailAddress(toRaw),
        domain: brand.domain,
        subject,
        intent: triage.intent,
        confidence: triage.confidence,
        autoSendSafe: false,
        action: "rate_limited",
        reason: `Sender hit 24h auto-reply cap (${quota.recentCount}/2)`,
        replySubject: triage.replySubject,
        replyText: triage.replyText,
        receivedAt,
        processedAt: new Date().toISOString(),
      });
      await sendResend({
        from: BRAND_PROFILES["framestack.tools"].fromAddress,
        to: [ADMIN_EMAIL],
        reply_to: fromEmail,
        subject: `[NEEDS HUMAN APPROVAL · Rate-Limited] [${brand.domain}] ${subject}`,
        text: [
          `Sender ${fromEmail} already received ${quota.recentCount} auto-replies in the last 24h.`,
          `Intent: ${triage.intent} (confidence ${triage.confidence.toFixed(2)})`,
          "",
          "Original message:",
          text.slice(0, 2000),
          "",
          "Suggested reply:",
          triage.replyText,
        ].join("\n"),
      });
      return Response.json({ ok: true, action: "rate_limited", intent: triage.intent, hash: claimed.hash });
    }

    if (domainVerified) {
      const replySubject = triage.replySubject.toLowerCase().startsWith("re:")
        ? triage.replySubject
        : `Re: ${subject}`;
      const refHeader = [references, inReplyTo, messageId].filter(Boolean).join(" ").trim();
      const sent = await sendResend({
        from: brand.fromAddress,
        to: [fromEmail],
        bcc: [ADMIN_EMAIL],
        reply_to: `contact@${brand.domain}`,
        subject: replySubject,
        text: triage.replyText,
        headers: {
          "Auto-Submitted": "auto-replied",
          "X-ExGrowth-AutoReply": "1",
          ...(messageId ? { "In-Reply-To": messageId } : {}),
          ...(refHeader ? { References: refHeader } : {}),
        },
      });

      if (sent) {
        await recordSenderAutoReply(fromEmail);
        await saveInboundRecord({
          hash: claimed.hash,
          messageId: messageId || dedupeKey,
          from: fromEmail,
          to: extractEmailAddress(toRaw),
          domain: brand.domain,
          subject,
          intent: triage.intent,
          confidence: triage.confidence,
          autoSendSafe: true,
          action: "auto_replied",
          reason: triage.reason,
          replySubject,
          replyText: triage.replyText,
          receivedAt,
          processedAt: new Date().toISOString(),
        });
        return Response.json({
          ok: true,
          action: "auto_replied",
          domain: brand.domain,
          intent: triage.intent,
          confidence: triage.confidence,
          hash: claimed.hash,
        });
      }
    }
  }

  /* ---------- 4. Default / Sensitive / Unverified Domain -> Draft Approval Only ---------- */
  const approvalReasons = [
    hasSensitiveKeywords ? "Sensitive keyword detected (refund/dispute/legal/invoice)" : null,
    !domainVerified && eligibleForAutoReply
      ? `Sending domain ${brand.domain} is not yet verified in Resend (RESEND_VERIFIED_DOMAINS)`
      : null,
    !eligibleForAutoReply ? `Intent=${triage.intent}, confidence=${triage.confidence.toFixed(2)}, autoSendSafe=${triage.autoSendSafe}` : null,
    dispatchedUpdateSlug ? `Dispatched update_tool_pr for ${dispatchedUpdateSlug}` : null,
  ]
    .filter((v): v is string => Boolean(v))
    .join("; ");

  await saveInboundRecord({
    hash: claimed.hash,
    messageId: messageId || dedupeKey,
    from: fromEmail,
    to: extractEmailAddress(toRaw),
    domain: brand.domain,
    subject,
    intent: triage.intent,
    confidence: triage.confidence,
    autoSendSafe: false,
    action: "draft_approval",
    reason: approvalReasons || triage.reason,
    replySubject: triage.replySubject,
    replyText: triage.replyText,
    receivedAt,
    processedAt: new Date().toISOString(),
  });

  await sendResend({
    from: BRAND_PROFILES["framestack.tools"].fromAddress,
    to: [ADMIN_EMAIL],
    reply_to: fromEmail,
    subject: `[NEEDS HUMAN APPROVAL] [${brand.domain}] ${subject}`,
    text: [
      `Target Site / Reply-From Alias: contact@${brand.domain}`,
      `Sender: ${fromRaw}`,
      `Intent: ${triage.intent} (confidence: ${triage.confidence.toFixed(2)})`,
      `Escalation Reason: ${approvalReasons || triage.reason}`,
      `Blob Record: inbound/${claimed.hash}.json`,
      "",
      "--- Original Message ---",
      text.slice(0, 3000) || "(empty body)",
      "",
      "--- Suggested Draft Reply ---",
      `Subject: ${triage.replySubject}`,
      "",
      triage.replyText || "(no draft generated)",
    ].join("\n"),
  });

  return Response.json({
    ok: true,
    action: "draft_approval",
    domain: brand.domain,
    intent: triage.intent,
    confidence: triage.confidence,
    dispatchedUpdateSlug,
    hash: claimed.hash,
  });
}
