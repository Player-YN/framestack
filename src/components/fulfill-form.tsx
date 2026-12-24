"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const fieldClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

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
      <div className="panel rounded-2xl p-6 text-sm text-muted-foreground">
        Verifying your secure FrameStack order link…
      </div>
    );
  }

  if (submitted || order?.status === "queued" || order?.status === "processing" || order?.status === "delivered") {
    return (
      <div className="panel flex flex-col gap-3 rounded-2xl border border-primary/50 p-6" role="status">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          {order?.status === "delivered" ? "Published Live" : "Automated Verification Running"}
        </p>
        <h2 className="font-heading text-2xl">
          {order?.status === "delivered"
            ? "Your FrameStack listing is live."
            : "Details received — cloud verification started (<5 min)."}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Order <code className="font-mono text-foreground">{orderId}</code> is in our cloud auto-fulfillment pipeline.
          You will receive an email from <code className="font-mono text-foreground">contact@framestack.tools</code> with
          your live EN + ZH listing links, Verified Badge snippet, and IndexNow confirmation as soon as deployment finishes.
        </p>
        {order?.publishedUrls?.length ? (
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {order.publishedUrls.map((url) => (
              <li key={url}>
                <a href={url} className="text-primary underline underline-offset-4">
                  {url}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="panel flex flex-col gap-3 rounded-2xl border border-destructive/40 p-6" role="alert">
        <h2 className="font-heading text-xl">Unable to verify fulfillment link</h2>
        <p className="text-sm text-muted-foreground">{error}</p>
        <p className="text-sm text-muted-foreground">
          Need help? Email{" "}
          <a href="mailto:contact@framestack.tools" className="text-primary underline">
            contact@framestack.tools
          </a>{" "}
          with your Stripe receipt ID.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="panel flex flex-col gap-5 rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-primary">Paid Order Verified</p>
          <p className="text-sm text-muted-foreground">
            Order <code className="font-mono text-foreground">{order.orderId}</code> · Plan{" "}
            <code className="font-mono text-foreground">{order.sku}</code>
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="fulfill-tool-name">Tool or Brand Name *</Label>
          <Input
            id="fulfill-tool-name"
            name="toolName"
            required
            minLength={2}
            maxLength={100}
            defaultValue={order.toolName}
            placeholder="e.g. Remotion"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="fulfill-website">Official Website (https://) *</Label>
          <Input
            id="fulfill-website"
            name="website"
            type="url"
            required
            defaultValue={order.website}
            placeholder="https://yourtool.com"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="fulfill-category">Primary Category Hub *</Label>
          <select id="fulfill-category" name="category" required defaultValue={order.category} className={fieldClass}>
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
        <div className="flex flex-col gap-2">
          <Label htmlFor="fulfill-email">Delivery Notification Email *</Label>
          <Input
            id="fulfill-email"
            name="email"
            type="email"
            required
            defaultValue={order.email}
            placeholder="founder@yourtool.com"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="fulfill-pricing">Pricing Page URL (optional)</Label>
          <Input
            id="fulfill-pricing"
            name="pricingUrl"
            type="url"
            defaultValue={order.pricingUrl}
            placeholder="https://yourtool.com/pricing"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="fulfill-mcp">MCP / API Docs URL (optional)</Label>
          <Input
            id="fulfill-mcp"
            name="mcpUrl"
            type="url"
            defaultValue={order.mcpUrl}
            placeholder="https://yourtool.com/docs/mcp"
          />
        </div>
        <div className="flex flex-col gap-2 md:col-span-2">
          <Label htmlFor="fulfill-demo">Official Demo URL — YouTube / Vimeo (optional)</Label>
          <Input
            id="fulfill-demo"
            name="demoUrl"
            type="url"
            defaultValue={order.demoUrl}
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="fulfill-tagline">One-line Tagline / Sponsor Copy (optional)</Label>
        <Textarea
          id="fulfill-tagline"
          name="tagline"
          maxLength={200}
          defaultValue={order.tagline}
          placeholder="Short factual summary or sponsor headline (max 200 chars)"
        />
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <Button type="submit" disabled={submitting} className="w-fit rounded-full px-6">
        {submitting ? "Starting cloud verification…" : "Submit & Publish Live (<5 min)"}
      </Button>
    </form>
  );
}
