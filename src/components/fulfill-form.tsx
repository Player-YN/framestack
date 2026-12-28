"use client";

import { ArrowRight, Check, Loader2, ShieldCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FulfillmentStepper, fulfillmentStageFromStatus } from "@/components/checkout/fulfillment-stepper";

const inputClass =
  "flex h-11 w-full rounded-xl border border-[#0F1115]/14 bg-[#FAF9F6] px-3.5 text-[14.5px] font-medium text-[#0F1115] placeholder:text-[#8E939E] focus-visible:border-[#0F1115] focus-visible:bg-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#FF3D1F]/20";

interface OrderSummary {
  orderId: string;
  sku: string;
  status: string;
  email: string;
  toolName: string;
  website: string;
  pricingUrl: string;
  category: string;
  targetHub: string;
  mcpUrl: string;
  demoUrl: string;
  tagline: string;
  publishedSlug: string | null;
  publishedUrls: string[];
}

export function FulfillForm({ categories }: { categories: Array<{ slug: string; name: string }> }) {
  const params = useSearchParams();
  const sessionId = params.get("session_id") ?? "";
  const orderId = params.get("order_id") ?? "";
  const token = params.get("token") ?? "";

  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!sessionId || !orderId || !token) {
      setError("Missing secure fulfillment link parameters. Open the exact link sent in your FrameStack order confirmation email.");
      setLoading(false);
      return;
    }
    let active = true;
    const qs = new URLSearchParams({ session_id: sessionId, order_id: orderId, token });
    fetch(`/api/fulfill?${qs.toString()}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!active) return;
        if (!res.ok || !data.ok) {
          setError(data.error || "Could not verify fulfillment link.");
        } else {
          setOrder(data.order);
        }
      })
      .catch(() => {
        if (active) setError("Network error while verifying fulfillment link.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sessionId, orderId, token]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    try {
      const res = await fetch("/api/fulfill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          order_id: orderId,
          token,
          toolName: String(form.get("toolName") ?? ""),
          website: String(form.get("website") ?? ""),
          category: String(form.get("category") ?? ""),
          pricingUrl: String(form.get("pricingUrl") ?? ""),
          mcpUrl: String(form.get("mcpUrl") ?? ""),
          demoUrl: String(form.get("demoUrl") ?? ""),
          tagline: String(form.get("tagline") ?? ""),
          email: String(form.get("email") ?? order?.email ?? ""),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not queue fulfillment.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Could not reach fulfillment server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 rounded-3xl border border-[#0F1115]/10 bg-white p-6 text-[14.5px] font-medium text-[#4A4F5A] shadow-xs">
        <Loader2 className="size-4 animate-spin text-[#FF3D1F]" aria-hidden />
        Verifying your secure FrameStack order link…
      </div>
    );
  }

  if (submitted || order?.status === "queued" || order?.status === "processing" || order?.status === "delivered") {
    const stage = submitted ? 2 : fulfillmentStageFromStatus(order?.status);
    return (
      <div className="space-y-5" role="status">
        <FulfillmentStepper activeStep={stage} />
        <div className="rounded-3xl border border-[#0F8B5F]/30 bg-[#E9F6F0] p-6 text-[#0F1115]">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F8B5F]">
            {stage === 4 ? "Published Live" : "Automated Verification Running"}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#0F1115]">
            {stage === 4
              ? "Your FrameStack listing is live."
              : "Details received — cloud verification started (<5 min)."}
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[#4A4F5A]">
            Order <code className="font-mono font-semibold text-[#0F1115]">{orderId}</code> is moving through our
            automated fulfillment pipeline. We will email your live EN + ZH links, Verified Badge snippet, and
            IndexNow confirmation from{" "}
            <code className="font-mono font-semibold text-[#0F1115]">contact@framestack.tools</code>.
          </p>
          {order?.publishedUrls?.length ? (
            <ul className="mt-4 space-y-1.5 text-[14px] font-semibold">
              {order.publishedUrls.map((url) => (
                <li key={url}>
                  <a href={url} className="inline-flex items-center gap-1.5 text-[#0F8B5F] underline underline-offset-4">
                    <Check className="size-4" aria-hidden />
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="rounded-3xl border border-[#DF2B10]/30 bg-[#FFF1EE] p-6 text-[#0F1115]" role="alert">
        <h2 className="font-display text-xl font-bold text-[#C82C13]">Unable to verify fulfillment link</h2>
        <p className="mt-1.5 text-[14px] text-[#4A4F5A]">{error}</p>
        <p className="mt-2 text-[14px] text-[#4A4F5A]">
          Need help? Email{" "}
          <a href="mailto:contact@framestack.tools" className="font-semibold text-[#0F1115] underline">
            contact@framestack.tools
          </a>{" "}
          with your Stripe receipt ID.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <FulfillmentStepper activeStep={1} />
      <form
        onSubmit={onSubmit}
        className="space-y-5 rounded-3xl border border-[#0F1115]/10 bg-white p-6 shadow-[0_14px_38px_-22px_rgba(15,17,21,0.14)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0F1115]/[0.08] pb-4">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F8B5F]">
              <ShieldCheck className="size-3.5" aria-hidden />
              Paid Order Verified
            </p>
            <p className="mt-0.5 text-[13.5px] text-[#4A4F5A]">
              Order <code className="font-mono font-semibold text-[#0F1115]">{order.orderId}</code> · Plan{" "}
              <code className="font-mono font-semibold text-[#0F1115]">{order.sku}</code>
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="fulfill-tool-name" className="text-[13.5px] font-semibold text-[#0F1115]">
              Tool or Brand Name <span className="text-[#FF3D1F]">*</span>
            </label>
            <input
              id="fulfill-tool-name"
              name="toolName"
              required
              minLength={2}
              maxLength={100}
              defaultValue={order.toolName}
              placeholder="e.g. Remotion"
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="fulfill-website" className="text-[13.5px] font-semibold text-[#0F1115]">
              Official Website (https://) <span className="text-[#FF3D1F]">*</span>
            </label>
            <input
              id="fulfill-website"
              name="website"
              type="url"
              required
              defaultValue={order.website}
              placeholder="https://yourtool.com"
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="fulfill-category" className="text-[13.5px] font-semibold text-[#0F1115]">
              Primary Category Hub <span className="text-[#FF3D1F]">*</span>
            </label>
            <select id="fulfill-category" name="category" required defaultValue={order.category} className={inputClass}>
              <option value="" disabled>
                Choose a hub
              </option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="fulfill-email" className="text-[13.5px] font-semibold text-[#0F1115]">
              Delivery Notification Email <span className="text-[#FF3D1F]">*</span>
            </label>
            <input
              id="fulfill-email"
              name="email"
              type="email"
              required
              defaultValue={order.email}
              placeholder="founder@yourtool.com"
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="fulfill-pricing" className="text-[13.5px] font-semibold text-[#4A4F5A]">
              Pricing Page URL (optional)
            </label>
            <input
              id="fulfill-pricing"
              name="pricingUrl"
              type="url"
              defaultValue={order.pricingUrl}
              placeholder="https://yourtool.com/pricing"
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="fulfill-mcp" className="text-[13.5px] font-semibold text-[#4A4F5A]">
              MCP / API Docs URL (optional)
            </label>
            <input
              id="fulfill-mcp"
              name="mcpUrl"
              type="url"
              defaultValue={order.mcpUrl}
              placeholder="https://yourtool.com/docs/mcp"
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="fulfill-demo" className="text-[13.5px] font-semibold text-[#4A4F5A]">
              Official Demo URL — YouTube / Vimeo (optional)
            </label>
            <input
              id="fulfill-demo"
              name="demoUrl"
              type="url"
              defaultValue={order.demoUrl}
              placeholder="https://www.youtube.com/watch?v=..."
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="fulfill-tagline" className="text-[13.5px] font-semibold text-[#4A4F5A]">
              One-line Tagline / Sponsor Copy (optional)
            </label>
            <textarea
              id="fulfill-tagline"
              name="tagline"
              rows={2}
              maxLength={200}
              defaultValue={order.tagline}
              placeholder="Short factual summary or sponsor headline (max 200 chars)"
              className="w-full rounded-xl border border-[#0F1115]/14 bg-[#FAF9F6] px-3.5 py-2.5 text-[14.5px] text-[#0F1115] focus-visible:border-[#0F1115] focus-visible:bg-white focus-visible:outline-hidden"
            />
          </div>
        </div>

        {error ? (
          <p className="rounded-xl bg-[#FFF1EE] px-4 py-2.5 text-[13.5px] font-semibold text-[#C82C13]" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="fs-magnetic-btn h-12 cursor-pointer bg-[#FF3D1F] px-6 text-[14.5px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(255,61,31,0.55)] hover:bg-[#DF2B10] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Starting cloud verification…
            </>
          ) : (
            <>
              Submit &amp; Publish Live (&lt;5 min)
              <ArrowRight className="size-4" aria-hidden />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
