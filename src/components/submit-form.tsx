"use client";

import { useState } from "react";
import { applyForListing } from "@/app/actions/submissions";
import { CopyButton } from "@/components/copy-button";
import { siteConfig } from "@/config/site";
import facetValues from "@/data/facet-values.json";
import type { Locale } from "@/lib/types";
import { vl } from "@/lib/labels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const fieldClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function SubmitForm({
  categories,
  locale = "en",
}: {
  categories: Array<{ slug: string; name: string }>;
  locale?: Locale;
}) {
  const zh = locale === "zh";
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<{ fallback?: boolean; mailto?: string; summaryText?: string } | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      website: String(form.get("website") ?? ""),
      category: String(form.get("category") ?? ""),
      pricingUrl: String(form.get("pricingUrl") ?? ""),
      demoUrl: String(form.get("demoUrl") ?? ""),
      controlSurface: form.getAll("controlSurface").map(String),
      exports: form.getAll("exports").map(String),
      hosting: form.getAll("hosting").map(String),
      pricingModel: String(form.get("pricingModel") ?? ""),
      freeTier: String(form.get("freeTier") ?? "unknown"),
      pitch: String(form.get("pitch") ?? ""),
      email: String(form.get("email") ?? ""),
      tier: "free",
    };
    setPending(true);
    const result = await applyForListing(payload);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (result.stored === "mailto-fallback") {
      const lines = [
        `Tool: ${payload.name}`,
        `Website: ${payload.website}`,
        `Hub: ${payload.category}`,
        payload.pricingUrl ? `Pricing URL: ${payload.pricingUrl}` : null,
        payload.demoUrl ? `Demo URL: ${payload.demoUrl}` : null,
        payload.controlSurface.length ? `Control surface: ${payload.controlSurface.join(", ")}` : null,
        payload.exports.length ? `Exports: ${payload.exports.join(", ")}` : null,
        payload.hosting.length ? `Hosting: ${payload.hosting.join(", ")}` : null,
        payload.pricingModel ? `Pricing model: ${payload.pricingModel}` : null,
        `Free tier: ${payload.freeTier}`,
        `Contact email: ${payload.email}`,
        "",
        `Pitch: ${payload.pitch}`,
      ].filter((line): line is string => line !== null);
      const body = lines.join("\n");
      const subject = zh ? `FrameStack 工具收录提交：${payload.name}` : `FrameStack listing submission: ${payload.name}`;
      const mailto = `mailto:${siteConfig.operator.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setDone({ fallback: true, mailto, summaryText: body });
      return;
    }
    setDone({ fallback: false });
  }

  if (done?.fallback && done.mailto && done.summaryText) {
    return (
      <div className="flex flex-col gap-4 rounded-2xl border border-primary/50 bg-card p-6" role="status">
        <h2 className="font-heading text-2xl">{zh ? "表单已校验 — 请点击下方直发邮件完成提交" : "Submission formatted — send via email to complete"}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {zh
            ? `自动收件 Webhook 暂未开启；为确保你的收录申请不会丢失，请点击按钮直发至 ${siteConfig.operator.email}，或一键复制下方结构化内容发送给我们。`
            : `Automated webhook storage is currently offline on this environment. To guarantee your listing is never dropped, click below to send the prefilled email to ${siteConfig.operator.email} or copy the structured brief.`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <a href={done.mailto} className="btn-primary rounded-full px-5 text-sm">
            {zh ? `打开邮件发送至 ${siteConfig.operator.email}` : `Send via email (${siteConfig.operator.email})`}
          </a>
          <CopyButton text={done.summaryText} label={zh ? "复制申请内容" : "Copy submission"} copiedLabel={zh ? "已复制" : "Copied"} className="rounded-full" />
        </div>
        <pre className="overflow-x-auto rounded-xl border border-border/60 bg-background/60 p-4 font-mono text-xs text-foreground/85">{done.summaryText}</pre>
      </div>
    );
  }

  if (done) {
    const p = zh ? "/zh" : "";
    return (
      <div className="flex flex-col gap-5" role="status">
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-6">
          <h2 className="font-heading text-2xl">{zh ? "已收到申请，等待人工审核。" : "Application received for review."}</h2>
          <p className="text-sm text-muted-foreground">{zh ? "工具收录免费，属性将依据官网核验。" : "Vendor listings are free. Attributes are checked against official sources."}</p>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-primary/50 bg-surface-1/90 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              {zh ? "跳过 2–3 周免费排队 · 48 小时优先上架 ($49)" : "Skip the 2–3 week queue · Publish in 48h ($49)"}
            </p>
            <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 font-mono text-[11px] text-primary">
              {zh ? "一次性买断 · 不自动续费" : "One-time · Zero auto-renew"}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {zh
              ? "免费申请按月度/双周批次审核且使用 rel=\"nofollow ugc\" 基础卡片。如果您正在发布窗口期，可升级快速收录详情包："
              : "Free submissions enter our monthly editorial queue with a basic card and rel=\"nofollow ugc\". Launching now? Upgrade to Fast-Track & Rich SEO/GEO Profile:"}
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>{zh ? "48 个工作小时内优先完成核验并上线（不通过全额退款）" : "48-business-hour verification & publish SLA (100% refund if ineligible)"}</li>
            <li>{zh ? "永久 dofollow 外链、中英双语富媒体详情页与 MCP/CLI 配置栏" : "Permanent dofollow link, bilingual EN+ZH card, and MCP/CLI setup block"}</li>
            <li>{zh ? "优先纳入 A vs B 长尾对比页、framestack-mcp 与 IndexNow 秒推" : "Priority inclusion in A vs B comparisons, framestack-mcp & IndexNow ping"}</li>
          </ul>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={`${p}/sponsor#fast-track`}
              className="btn-primary rounded-full px-5 text-sm"
            >
              {zh ? "升级 48 小时快速收录 ($49) →" : "Upgrade to Fast-Track ($49) →"}
            </a>
            <a
              href={`${p}/badge`}
              className="font-mono text-xs text-muted-foreground underline underline-offset-4 hover:text-primary"
            >
              {zh ? "或挂载免费徽章进入周审队列" : "Or embed free badge for weekly queue"}
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="tool-name">{zh ? "工具名称" : "Tool name"}</Label>
          <Input id="tool-name" name="name" required minLength={2} maxLength={80} placeholder="Northlight" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="tool-url">{zh ? "官网" : "Website"}</Label>
          <Input id="tool-url" name="website" type="url" required placeholder="https://" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="category">{zh ? "分类" : "Category"}</Label>
          <select id="category" name="category" required defaultValue="" className={fieldClass}>
            <option value="" disabled>
              {zh ? "选择分类" : "Choose a hub"}
            </option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="contact">{zh ? "联系邮箱" : "Contact email"}</Label>
          <Input id="contact" name="email" type="email" required maxLength={200} autoComplete="email" spellCheck={false} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="pricing-url">{zh ? "价格页链接" : "Pricing page URL"}</Label>
          <Input id="pricing-url" name="pricingUrl" type="url" placeholder="https://" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="demo-url">{zh ? "官方演示（YouTube/Vimeo 链接）" : "Official demo (YouTube/Vimeo URL)"}</Label>
          <Input id="demo-url" name="demoUrl" type="url" placeholder="https://www.youtube.com/watch?v=" />
        </div>
      </div>
      {(["control", "export", "hosting"] as const).map((key) => {
        const facet = { values: facetValues[key] };
        const name = key === "control" ? "controlSurface" : key === "export" ? "exports" : "hosting";
        const legend = key === "control" ? zh ? "控制方式" : "Control surface (how an agent or user drives it)" : key === "export" ? zh ? "导出格式" : "Export formats" : zh ? "部署方式" : "Hosting";
        return (
          <fieldset key={key} className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">{legend}</legend>
            <div className="flex flex-wrap gap-2">
              {facet.values.map((v) => (
                <label key={v} className="flex items-center gap-1.5 rounded-sm border border-border px-2 py-1 font-mono text-xs">
                  <input type="checkbox" name={name} value={v} />
                  {vl(v, locale)}
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="pricing-model">{zh ? "计费方式" : "Pricing model"}</Label>
          <select id="pricing-model" name="pricingModel" defaultValue="" className={fieldClass}>
            <option value="">{zh ? "不确定" : "Not sure"}</option>
            {facetValues.pricing.map((v) => (
              <option key={v} value={v}>{vl(v, locale)}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="free-tier">{zh ? "官网是否提供免费档？" : "Free tier on your pricing page?"}</Label>
          <select id="free-tier" name="freeTier" defaultValue="unknown" className={fieldClass}>
            <option value="yes">{zh ? "是" : "Yes"}</option>
            <option value="no">{zh ? "否" : "No"}</option>
            <option value="unknown">{zh ? "不确定" : "Not sure"}</option>
          </select>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="pitch">{zh ? "简短介绍" : "Short pitch"}</Label>
        <Textarea
          id="pitch"
          name="pitch"
          required
          minLength={12}
          maxLength={500}
          placeholder={zh ? "说明 Agent 能执行的剪辑操作，并附上官网证据页面。" : "What the agent can do with it (cut, caption, reframe…), and the official page that says so."}
        />
      </div>
      <p className="text-sm text-muted-foreground">
        {zh ? "勾选的属性将根据官网原文逐项审核，确认后才标记为已核验。" : "Every attribute you select is checked against official pages before it appears as verified."}
      </p>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} aria-describedby="apply-disabled-reason">
        {pending ? zh ? "正在保存…" : "Saving application…" : zh ? "提交收录" : "Submit a listing"}
      </Button>
      <p id="apply-disabled-reason" className="text-sm text-muted-foreground">
        {zh ? "必填：工具名称、官网、分类、联系邮箱和简介。" : "Required: tool name, website, hub, contact email, and pitch."}
      </p>
    </form>
  );
}
